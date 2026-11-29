
import type { AppData, Campaign, Task } from "./types";

export const inr = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");

export const pct = (n: number) =>
  Number.isFinite(n) ? (n * 100).toFixed(1) + "%" : "n/a";

export const safeDiv = (a: number, b: number) =>
  b > 0 ? a / b : NaN;

export interface CampaignMetrics extends Campaign {
  cpa: number;
  cpr: number;
  showRate: number;
  budgetUse: number;
  shareSpend: number;
  shareAttendees: number;
}

export function computeMetrics(data: AppData) {
  const hist = data.campaigns.filter((c) => c.kind === "historical");
  const planned = data.campaigns.filter((c) => c.kind === "plan");

  const sum = (
    k: "spend" | "registrations" | "attendees",
    list = hist
  ) => list.reduce((s, c) => s + c[k], 0);

  const identified = data.settings.identifiedPeople;
  const targets = data.settings.targets;

  // Source totals are authoritative for event-wide metrics.
  const source = data.sourceTotals;
  const registrations = sum("registrations");
  const attendees = source?.attendees ?? sum("attendees");
  const registeredAttendees =
    source?.registeredAttendees ?? sum("attendees");
  const unattributedAttendees =
    source?.unattributedAttendees ?? 0;
  const spend = source?.spend ?? sum("spend");

  // The approved budget is event-wide. The workbook does not
  // provide approved budgets for individual historical campaigns.
  const budget = targets.budget;

  const campaigns: CampaignMetrics[] = data.campaigns.map((c) => ({
    ...c,
    cpa: safeDiv(c.spend, c.attendees),
    cpr: safeDiv(c.spend, c.registrations),
    showRate: safeDiv(c.attendees, c.registrations),
    budgetUse: c.budget > 0 ? safeDiv(c.spend, c.budget) : NaN,
    shareSpend: c.kind === "historical" ? safeDiv(c.spend, spend) : NaN,
    shareAttendees:
      c.kind === "historical" ? safeDiv(c.attendees, attendees) : NaN,
  }));

  const blendedCpa = safeDiv(spend, attendees);
  const blendedCpr = safeDiv(spend, registrations);

  const histMetrics = campaigns.filter(
    (c) => c.kind === "historical"
  );

  const underperformers = histMetrics
    .filter(
      (c) =>
        Number.isFinite(c.cpa) &&
        c.cpa > blendedCpa * 1.2
    )
    .sort((a, b) => b.cpa - a.cpa);

  const efficient = [...histMetrics]
    .filter((c) => Number.isFinite(c.cpa))
    .sort((a, b) => a.cpa - b.cpa);

  return {
    totals: {
      identified,
      registrations,
      attendees,
      registeredAttendees,
      unattributedAttendees,
      verifiedAdmissionEvents: source?.verifiedAdmissionEvents ?? attendees,
      spend,
      budget,
      registeredPeople: source?.registeredPeople ?? registrations,
    },
    targets,
    attainment: {
      identified: safeDiv(identified, targets.identified),
      registrations: safeDiv(registrations, targets.registrations),
      attendees: safeDiv(attendees, targets.attendees),
      budget: safeDiv(spend, targets.budget),
    },
    funnel: {
      identifiedToRegistered: safeDiv(registrations, identified),
      registeredToAttended: safeDiv(
        registeredAttendees,
        source?.registeredPeople ?? registrations
      ),
      identifiedToAttended: safeDiv(attendees, identified),
    },
    blendedCpa,
    blendedCpr,
    campaigns,
    underperformers,
    efficient,
    nextEdition: data.settings.nextEdition,
  };
}

export type Metrics = ReturnType<typeof computeMetrics>;

/** Forecast using the historical blended cost per attendee. */
export function forecastAtSpend(m: Metrics, spend: number) {
  return Math.round(safeDiv(spend, m.blendedCpa));
}

/** Linear reallocation scenario. Actual returns may differ due to saturation. */
export function simulateReallocation(
  m: Metrics,
  fromName: string,
  toNames: string[],
  amount: number
) {
  const from = m.campaigns.find((c) => c.name === fromName);
  const tos = m.campaigns.filter((c) => toNames.includes(c.name));

  if (
    !from ||
    tos.length === 0 ||
    !Number.isFinite(from.cpa) ||
    tos.some((c) => !Number.isFinite(c.cpa) || c.cpa <= 0)
  ) {
    return null;
  }

  const lost = amount / from.cpa;
  const gained = tos.reduce(
    (s, c) => s + amount / tos.length / c.cpa,
    0
  );

  return {
    lost: Math.round(lost),
    gained: Math.round(gained),
    net: Math.round(gained - lost),
  };
}

/** Build the live context sent to the AI analyst. */
export function buildContext(data: AppData) {
  const m = computeMetrics(data);

  return {
    disclaimer:
      "The CampusFest 2025 workbook contains fictional/synthetic event records. " +
      "The dashboard figures are calculated from those source records, not invented campaign allocations. " +
      "Campaign attendees use recorded first-touch attribution; attribution does not prove causation. " +
      "The event had 2,050 unique verified external attendees, of whom 1,925 were registered and 125 were unregistered and unattributed. " +
      "The workbook provides total event marketing budget but no approved budget per individual campaign. " +
      "Reported daily reach is not globally unique. Next-edition targets and venue capacity are assumptions. " +
      "No creative-level, demographic, timing or channel-saturation evidence is available.",

    snapshot: data.sourceTotals?.snapshot ?? "Not available",
    totals: m.totals,
    targets: m.targets,
    attainment: m.attainment,
    funnel: m.funnel,

    blendedCostPerAttendee: Math.round(m.blendedCpa),
    blendedCostPerRegistration: Math.round(m.blendedCpr),

    nextEditionAssumptions: m.nextEdition,

    campaigns: m.campaigns.map((c) => ({
      name: c.name,
      channel: c.channel,
      kind: c.kind,
      status: c.status,
      owner: c.owner,
      // Null means the source does not provide this value.
      budget: c.budget > 0 ? c.budget : null,
      spend: c.spend,
      registrations: c.registrations,
      attendees: c.attendees,
      costPerAttendee: Number.isFinite(c.cpa)
        ? Math.round(c.cpa)
        : null,
      costPerRegistration: Number.isFinite(c.cpr)
        ? Math.round(c.cpr)
        : null,
      showRate: Number.isFinite(c.showRate)
        ? +c.showRate.toFixed(3)
        : null,
    })),

    underperformers: m.underperformers.map((c) => c.name),

    tasks: data.tasks.map((t: Task) => ({
      title: t.title,
      owner: t.owner,
      deadline: t.deadline,
      priority: t.priority,
      status: t.status,
    })),
  };
}

/** Rule-based analyst used when no AI provider is reachable. */
export function fallbackAnswer(question: string, data: AppData): string {
  const q = question.toLowerCase();
  const m = computeMetrics(data);
  const hist = m.campaigns.filter((c) => c.kind === "historical");

  const note =
    "\n\n_Fallback analyst. Figures come from the original CampusFest workbook snapshot. Campaign attribution is not proof of causation._";

  const named = m.campaigns.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.channel.toLowerCase())
  );

  if (/(create|add|make).*(task)/.test(q)) {
    const target =
      named?.name ?? m.underperformers[0]?.name ?? "top campaign";

    const proposal = {
      title: `Review ${target} performance and reallocation plan`,
      owner: named?.owner ?? "Growth lead",
      deadline: new Date(Date.now() + 7 * 864e5)
        .toISOString()
        .slice(0, 10),
      priority: "High",
    };

    return (
      `I can propose this task. It will only be added after you confirm:\n\n` +
      `\`\`\`task-proposal\n${JSON.stringify(proposal)}\n\`\`\``
    ) + note;
  }

  if (/(realloc|shift|move|budget)/.test(q)) {
    const ps = hist.find((c) => c.name === "Paid Social");
    const amount = ps
      ? Math.round((ps.spend * 0.3) / 1000) * 1000
      : 25000;

    const sim = simulateReallocation(
      m,
      "Paid Social",
      ["Student Referrals", "College Partnerships"],
      amount
    );

    const lines = [...hist]
      .sort((a, b) => a.cpa - b.cpa)
      .map(
        (c) =>
          `| ${c.name} | ${inr(c.spend)} | ${c.attendees} | ${inr(c.cpa)} |`
      )
      .join("\n");

    return (
      `**Illustrative reallocation scenario**\n\n` +
      `| Campaign | Spend | Attributed attendees | Cost/attributed attendee |\n` +
      `|---|---:|---:|---:|\n${lines}\n\n` +
      `Moving ${inr(amount)} from Paid Social and splitting it equally between Student Referrals and College Partnerships, assuming constant historical CPA:\n\n` +
      `- Estimated attendees lost: ${sim?.lost ?? "n/a"}\n` +
      `- Estimated attendees gained: ${sim?.gained ?? "n/a"}\n` +
      `- Estimated net change: ${sim?.net ?? "n/a"}\n\n` +
      `**Caveat:** This is a linear scenario, not a guaranteed outcome. Channel saturation and diminishing returns are not measured. Test a smaller shift and monitor results.`
    ) + note;
  }

  if (named) {
    const c = named;
    const ratio = safeDiv(c.cpa, m.blendedCpa);

    return (
      `**${c.name}**\n\n` +
      `- Source-attributed spend: ${inr(c.spend)}\n` +
      `- Registrations attributed to campaign: ${c.registrations}\n` +
      `- First-touch-attributed attendees: ${c.attendees}\n` +
      `- Cost per attributed attendee: ${inr(c.cpa)}\n` +
      `- Cost per registration: ${inr(c.cpr)}\n` +
      `- Campaign attendee-to-registration ratio: ${pct(c.showRate)}\n` +
      `- Event-wide blended cost per attendee: ${inr(m.blendedCpa)}\n\n` +
      (c.cpa > m.blendedCpa * 1.2
        ? "This campaign is above 1.2× the event-wide blended cost per attendee. The source data does not establish why."
        : "This campaign is at or below 1.2× the event-wide blended cost per attendee.") +
      (Number.isFinite(ratio) ? ` Its attributed cost is ${ratio.toFixed(2)}× the event-wide blended rate.` : "")
    ) + note;
  }

  const rows = [...hist]
    .sort((a, b) => b.cpa - a.cpa)
    .map(
      (c) =>
        `| ${c.name} | ${inr(c.cpa)} | ${pct(c.showRate)} |`
    )
    .join("\n");

  return (
    `**CampusFest 2025 snapshot**\n\n` +
    `- Identified external people: ${m.totals.identified.toLocaleString("en-IN")}\n` +
    `- Registered people: ${m.totals.registrations.toLocaleString("en-IN")}\n` +
    `- Unique verified external attendees: ${m.totals.attendees.toLocaleString("en-IN")}\n` +
    `- Of those attendees, registered: ${m.totals.registeredAttendees.toLocaleString("en-IN")}\n` +
    `- Unregistered and unattributed attendees: ${m.totals.unattributedAttendees.toLocaleString("en-IN")}\n\n` +
    `**Funnel**\n\n` +
    `- Identified → registered: ${pct(m.funnel.identifiedToRegistered)}\n` +
    `- Registered → attended: ${pct(m.funnel.registeredToAttended)}\n` +
    `- Identified → attended: ${pct(m.funnel.identifiedToAttended)}\n\n` +
    `- Spend: ${inr(m.totals.spend)} of ${inr(m.totals.budget)} event budget\n` +
    `- Event-wide blended cost per attendee: ${inr(m.blendedCpa)}\n` +
    `- Campaigns above 1.2× blended cost: ${m.underperformers.map((c) => c.name).join(", ") || "none"}\n\n` +
    `| Campaign | Cost/attributed attendee | Attendee/registration ratio |\n` +
    `|---|---:|---:|\n${rows}\n\n` +
    `Ask about a campaign, budget reallocation, or a task proposal.`
  ) + note;
}

export function parseTaskProposal(
  text: string
): Omit<Task, "id" | "status"> | null {
  const match = text.match(/```task-proposal\s*([\s\S]*?)```/);
  if (!match?.[1]) return null;

  try {
    const proposal = JSON.parse(match[1]) as Record<string, unknown>;

    if (typeof proposal["title"] !== "string") return null;

    const priority = proposal["priority"];

    return {
      title: proposal["title"],
      owner:
        typeof proposal["owner"] === "string"
          ? proposal["owner"]
          : "Unassigned",
      deadline:
        typeof proposal["deadline"] === "string"
          ? proposal["deadline"]
          : "",
      priority:
        priority === "Low" ||
        priority === "Medium" ||
        priority === "High"
          ? priority
          : "Medium",
      source: "ai",
    };
  } catch {
    return null;
  }
}
