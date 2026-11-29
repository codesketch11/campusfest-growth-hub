import { describe, expect, it } from "vitest";
import { SEED } from "@/lib/types";
import { computeMetrics, parseTaskProposal, simulateReallocation } from "@/lib/metrics";

describe("metrics", () => {
  const m = computeMetrics(SEED);
  it("totals match the seeded historical figures", () => {
    expect(m.totals).toMatchObject({ identified: 3625, registrations: 2800, attendees: 1925, spend: 274000 });
  });
  it("Paid Social cost per attendee is spend / attendees and flagged", () => {
    const ps = m.campaigns.find((c) => c.name === "Paid Social")!;
    expect(Math.round(ps.cpa)).toBe(274);
    expect(m.underperformers.map((c) => c.name)).toContain("Paid Social");
  });
  it("shifting Paid Social budget to referrals/partnerships nets attendees under linear CPA", () => {
    expect(simulateReallocation(m, "Paid Social", ["Student Referrals", "College Partnerships"], 30000)!.net).toBeGreaterThan(0);
  });
  it("only parses well-formed task proposals", () => {
    expect(parseTaskProposal("no block")).toBeNull();
    expect(parseTaskProposal('```task-proposal\n{"title":"X","priority":"High"}\n```')?.priority).toBe("High");
  });
});
