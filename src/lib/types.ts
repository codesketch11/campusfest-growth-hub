export type Channel =
  | "Ambassadors" | "Paid Social" | "Creators" | "Partnerships" | "Referrals" | "Organic" | "Community" | "Other";
export type CampaignStatus = "Planned" | "Active" | "Paused" | "Completed";
export type DataKind = "historical" | "plan";

export interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  budget: number;
  spend: number;
  registrations: number;
  attendees: number;
  owner: string;
  status: CampaignStatus;
  kind: DataKind;
}

export type TaskStatus = "To do" | "In progress" | "Blocked" | "Done";
export type Priority = "Low" | "Medium" | "High";
export interface Task {
  id: string;
  title: string;
  owner: string;
  deadline: string;
  priority: Priority;
  status: TaskStatus;
  source?: "manual" | "ai";
}

export interface Settings {
  identifiedPeople: number; // historical, synthetic
  targets: { identified: number; registrations: number; attendees: number; budget: number };
  nextEdition: { base: number; stretch: number; venueCapacity: number };
}

export interface SourceTotals {
  attendees: number;
  registeredAttendees: number;
  unattributedAttendees: number;
  verifiedAdmissionEvents: number;
  spend: number;
  registeredPeople: number;
  registrationRecords: number;
  snapshot: string;
}

export interface AppData {
  campaigns: Campaign[];
  tasks: Task[];
  settings: Settings;
  sourceTotals?: SourceTotals;
}

export const CHANNELS: Channel[] = ["Ambassadors", "Paid Social", "Creators", "Partnerships", "Referrals", "Organic", "Community", "Other"];
export const CAMPAIGN_STATUSES: CampaignStatus[] = ["Planned", "Active", "Paused", "Completed"];
export const TASK_STATUSES: TaskStatus[] = ["To do", "In progress", "Blocked", "Done"];
export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

const c = (id: string, name: string, channel: Channel, budget: number, spend: number, registrations: number, attendees: number, owner: string): Campaign =>
  ({ id, name, channel, budget, spend, registrations, attendees, owner, status: "Completed", kind: "historical" });

/** Synthetic CampusFest 2025 seed. Per-campaign registrations and budgets are synthetic allocations. */
export const SEED: AppData = {
  campaigns: [
    c("c1", "Campus Ambassadors", "Ambassadors", 45000, 42000, 560, 390, "Aanya"),
    c("c2", "Paid Social", "Paid Social", 95000, 93000, 620, 340, "Rohan"),
    c("c3", "Creator Partners", "Creators", 60000, 59000, 300, 175, "Meera"),
    c("c4", "College Partnerships", "Partnerships", 35000, 31000, 520, 385, "Kabir"),
    c("c5", "Student Referrals", "Referrals", 22000, 19000, 360, 275, "Ishita"),
    c("c6", "Organic Search", "Organic", 20000, 14000, 250, 195, "Dev"),
    c("c7", "Community Groups", "Community", 23000, 16000, 190, 165, "Sana"),
  ],
  tasks: [
    { id: "t1", title: "Audit Paid Social targeting and creative for CampusFest 2026", owner: "Rohan", deadline: "2026-12-15", priority: "High", status: "To do", source: "manual" },
    { id: "t2", title: "Sign MoUs with 10 new partner colleges", owner: "Kabir", deadline: "2026-12-31", priority: "High", status: "In progress", source: "manual" },
    { id: "t3", title: "Design referral reward tiers", owner: "Ishita", deadline: "2027-01-10", priority: "Medium", status: "To do", source: "manual" },
  ],
  settings: {
    identifiedPeople: 3625,
    targets: { identified: 3600, registrations: 3200, attendees: 2200, budget: 300000 },
    nextEdition: { base: 3000, stretch: 4000, venueCapacity: 5000 },
  },
};
