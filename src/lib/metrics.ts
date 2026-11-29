import type { AppData, Campaign, Task } from "./types";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const pct = (n: number) => (Number.isFinite(n) ? (n * 100).toFixed(1) + "%" : "n/a");
export const safeDiv = (a: number, b: number) => (b > 0 ? a / b : NaN);

export interface CampaignMetrics extends Campaign {
  cpa: number; // cost per attendee
  cpr: number; // cost per registration
  showRate: number; // attendees / registrations
  budgetUse: number;
  shareSpend: number;
  shareAttendees: number;
}

export function computeMetrics(data: AppData) {
  const hist = data.campaigns.filter((c) => c.kind === "historical");
  const sum = (k: "spend" | "registrations" | "attendees" | "budget", list = hist) => list.reduce((s, c) => s + c[k], 0);
  const spend = sum("spend"), registrations = sum("registrations"), attendees = sum("attendees"), budget = sum("budget");
  const identified = data.settings.identifiedPeople;
  const t = data.settings.targets;
  const campaigns: CampaignMetrics[] = data.campaigns.map((c) => ({
    ...c,
    cpa: safeDiv(c.spend, c.attendees),
    cpr: safeDiv(c.spend, c.registrations),
    showRate: safeDiv(c.attendees, c.registrations),
    budgetUse: safeDiv(c.spend, c.budget),
    shareSpend: c.kind === "historical" ? safeDiv(c.spend, spend) : NaN,
    shareAttendees: c.kind === "historical" ? safeDiv(c.attendees, attendees) : NaN,
  }));
  const blendedCpa = safeDiv(spend, attendees);
  const histMetrics = campaigns.filter((c) => c.kind === "historical");
  const underperformers = histMetrics.filter((c) => c.cpa > blendedCpa * 1.2).sort((a, b) => b.cpa - a.cpa);
  const efficient = [...histMetrics].filter((c) => Number.isFinite(c.cpa)).sort((a, b) => a.cpa - b.cpa);
  return {
    totals: { identified, registrations, attendees, spend, budget },
    targets: t,
    attainment: {
      identified: safeDiv(identified, t.identified),
      registrations: safeDiv(registrations, t.registrations),
      attendees: safeDiv(attendees, t.attendees),
      budget: safeDiv(spend, t.budget),
    },
    funnel: {
      identifiedToRegistered: safeDiv(registrations, identified),
      registeredToAttended: safeDiv(attendees, registrations),
      identifiedToAttended: safeDiv(attendees, identified),
    },
    blendedCpa,
    blendedCpr: safeDiv(spend, registrations),
    campaigns,
    underperformers,
    efficient,
    nextEdition: data.settings.nextEdition,
  };
}
export type Metrics = ReturnType<typeof computeMetrics>;

/** Forecast (assumption-based): attendees if historical CPA and attendee/registration ratio hold. */
export function forecastAtSpend(m: Metrics, spend: number) {
  return Math.round(safeDiv(spend, m.blendedCpa));
}

/** Simulate moving `amount` INR from one campaign to others, assuming constant (linear) CPA. */
export function simulateReallocation(m: Metrics, fromName: string, toNames: string[], amount: number) {
  const from = m.campaigns.find((c) => c.name === fromName);
  const tos = m.campaigns.filter((c) => toNames.includes(c.name));
  if (!from || tos.length === 0 || !Number.isFinite(from.cpa)) return null;
  const lost = amount / from.cpa;
  const gained = tos.reduce((s, c) => s + amount / tos.length / c.cpa, 0);
  return { lost: Math.round(lost), gained: Math.round(gained), net: Math.round(gained - lost) };
}

export function buildContext(data: AppData) {
  const m = computeMetrics(data);
  return {
    disclaimer:
      "Historical campaign data is SYNTHETIC CampusFest 2025 data. Campaign results are last-touch attribution, not causal. Per-campaign registration and budget splits are synthetic allocations. Next-edition targets and venue capacity are assumptions/proposals, not results. No per-campaign identified-people, demographic, timing, creative or channel-saturation data exists.",
    totals: m.totals,
    targets: m.targets,
    attainment: m.attainment,
    funnel: m.funnel,
    blendedCostPerAttendee: Math.round(m.blendedCpa),
    blendedCostPerRegistration: Math.round(m.blendedCpr),
    nextEditionAssumptions: m.nextEdition,
    campaigns: m.campaigns.map((c) => ({
      name: c.name, channel: c.channel, kind: c.kind, status: c.status, owner: c.owner,
      budget: c.budget, spend: c.spend, registrations: c.registrations, attendees: c.attendees,
      costPerAttendee: Number.isFinite(c.cpa) ? Math.round(c.cpa) : null,
      costPerRegistration: Number.isFinite(c.cpr) ? Math.round(c.cpr) : null,
      showRate: Number.isFinite(c.showRate) ? +c.showRate.toFixed(3) : null,
    })),
    underperformers: m.underperformers.map((c) => c.name),
    tasks: data.tasks.map((t: Task) => ({ title: t.title, owner: t.owner, deadline: t.deadline, priority: t.priority, status: t.status })),
  };
}

/** Rule-based, data-grounded analyst used when no AI provider is reachable. */
export function fallbackAnswer(question: string, data: AppData): string {
  const q = question.toLowerCase();
  const m = computeMetrics(data);
  const hist = m.campaigns.filter((c) => c.kind === "historical");
  const note = "\n\n_Fallback analyst (no AI provider reachable). Figures come from current app data; synthetic, attribution-based, not causal._";
  const named = m.campaigns.find((c) => q.includes(c.name.toLowerCase()) || q.includes(c.channel.toLowerCase()));

  if (/(create|add|make).*(task)/.test(q)) {
    const target = named?.name ?? m.underperformers[0]?.name ?? "top campaign";
    const proposal = { title: `Review ${target} performance and reallocation plan`, owner: named?.owner ?? "Growth lead", deadline: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), priority: "High" };
    return `I can create this task — it will only be added after you confirm:\n\n\`\`\`task-proposal\n${JSON.stringify(proposal)}\n\`\`\`` + note;
  }
  if (/(realloc|shift|move|budget)/.test(q)) {
    const ps = hist.find((c) => c.name === "Paid Social");
    const amt = ps ? Math.round(ps.spend * 0.3 / 1000) * 1000 : 25000;
    const sim = simulateReallocation(m, "Paid Social", ["Student Referrals", "College Partnerships"], amt);
    const lines = hist.sort((a, b) => a.cpa - b.cpa).map((c) => `| ${c.name} | ${inr(c.spend)} | ${c.attendees} | ${inr(c.cpa)} |`).join("\n");
    return `**Reallocation scenario (forecast, assumption-based)**\n\n| Campaign | Spend | Attendees | Cost/attendee |\n|---|---|---|---|\n${lines}\n\nMoving ${inr(amt)} from Paid Social (${ps ? inr(ps.cpa) : "n/a"}/attendee) split evenly into Student Referrals and College Partnerships, **assuming CPA stays constant**:\n\n- Attendees lost from Paid Social ≈ ${amt} ÷ CPA = ${sim?.lost ?? "n/a"}\n- Attendees gained ≈ ${sim?.gained ?? "n/a"}\n- Net ≈ **+${sim?.net ?? "n/a"}**\n\n**Caveat:** referral and partnership channels likely have diminishing returns and capacity limits; we have no saturation data. Test with a staged shift (e.g. 15% first) and measure.` + note;
  }
  if (named) {
    const c = named;
    const vs = safeDiv(c.cpa, m.blendedCpa);
    return `**${c.name}** (${c.kind === "historical" ? "historical, synthetic" : "plan"})\n\n- Spend ${inr(c.spend)} of ${inr(c.budget)} budget\n- Registrations ${c.registrations}, attendees ${c.attendees}\n- Cost per attendee = ${inr(c.spend)} ÷ ${c.attendees} = **${inr(c.cpa)}** (${Number.isFinite(vs) ? vs.toFixed(2) + "×" : "n/a"} the blended ${inr(m.blendedCpa)})\n- Show rate = ${c.attendees} ÷ ${c.registrations} = ${pct(c.showRate)} (overall ${pct(m.funnel.registeredToAttended)})\n\n${c.cpa > m.blendedCpa * 1.2 ? `This is an underperformer on cost efficiency. ${c.showRate < m.funnel.registeredToAttended ? "Its low show rate suggests registrations are lower-intent." : ""} Possible causes (unverified — no creative, targeting or timing data): broad audience, low intent from ad clicks, weak follow-up reminders.` : "Efficiency is at or better than blended."}` + note;
  }
  const rows = hist.sort((a, b) => b.cpa - a.cpa).map((c) => `| ${c.name} | ${inr(c.cpa)} | ${pct(c.showRate)} |`).join("\n");
  return `**CampusFest 2025 snapshot (synthetic)**\n\n- Identified ${m.totals.identified.toLocaleString()} → registered ${m.totals.registrations.toLocaleString()} (${pct(m.funnel.identifiedToRegistered)}) → attended ${m.totals.attendees.toLocaleString()} (${pct(m.funnel.registeredToAttended)})\n- Attendees vs target: ${m.totals.attendees} / ${m.targets.attendees} = ${pct(m.attainment.attendees)}\n- Spend ${inr(m.totals.spend)} → blended cost/attendee ${inr(m.blendedCpa)}\n- Underperformers (>1.2× blended CPA): ${m.underperformers.map((c) => c.name).join(", ") || "none"}\n\n| Campaign | Cost/attendee | Show rate |\n|---|---|---|\n${rows}\n\nTry: "Why is Paid Social expensive?", "Reallocate budget", or "Create a task".` + note;
}

export function parseTaskProposal(text: string): Omit<Task, "id" | "status"> | null {
  const mm = text.match(/```task-proposal\s*([\s\S]*?)```/);
  if (!mm?.[1]) return null;
  try {
    const o = JSON.parse(mm[1]) as Record<string, unknown>;
    if (typeof o["title"] !== "string") return null;
    const p = o["priority"];
    return {
      title: o["title"],
      owner: typeof o["owner"] === "string" ? o["owner"] : "Unassigned",
      deadline: typeof o["deadline"] === "string" ? o["deadline"] : "",
      priority: p === "Low" || p === "Medium" || p === "High" ? p : "Medium",
      source: "ai",
    };
  } catch {
    return null;
  }
}
