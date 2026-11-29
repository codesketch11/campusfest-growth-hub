
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SEED, type AppData, type Campaign, type Task, type Channel } from "./types";

const KEY = "campusfest-growth-os-v2";
const LEGACY_KEY = "campusfest-growth-os-v1";

interface Store {
  data: AppData;
  ready: boolean;
  upsertCampaign: (c: Campaign) => void;
  deleteCampaign: (id: string) => void;
  upsertTask: (t: Task) => void;
  deleteTask: (id: string) => void;
  reset: () => void;
}

interface DashboardSource {
  metadata: { snapshot: string };
  targets: {
    identified: number;
    registrations: number;
    attendees: number;
    budget: number;
  };
  totals: {
    identifiedPeople: number;
    registeredPeople: number;
    registrationRecords: number;
    attendees: number;
    registeredAttendees: number;
    unattributedAttendees: number;
    verifiedAdmissionEvents: number;
    spend: number;
  };
  campaigns: Array<{
    id: string;
    name: string;
    channel: string;
    owner: string;
    spend: number;
    registrations: number;
    attendees: number;
  }>;
}

const Ctx = createContext<Store | null>(null);

export const newId = () => Math.random().toString(36).slice(2, 10);

const toChannel = (channel: string): Channel => {
  const map: Record<string, Channel> = {
    ambassadors: "Ambassadors",
    paid_social: "Paid Social",
    creators: "Creators",
    college_partners: "Partnerships",
    referrals: "Referrals",
    organic: "Organic",
    community: "Community",
  };
  return map[channel] ?? "Other";
};

async function loadInitialData(): Promise<AppData> {
  let oldData: Partial<AppData> = {};

  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw) oldData = JSON.parse(raw) as Partial<AppData>;
  } catch {
    // Ignore corrupted saved data and load the source dataset.
  }

  try {
    const response = await fetch("/datasets/dashboard-data.json");
    if (!response.ok) throw new Error("Could not load dashboard dataset");

    const source = (await response.json()) as DashboardSource;

    const historicalCampaigns: Campaign[] = source.campaigns.map((c) => ({
      id: c.id,
      name: c.name,
      channel: toChannel(c.channel),
      budget: 0,
      spend: c.spend,
      registrations: c.registrations,
      attendees: c.attendees,
      owner: c.owner,
      status: "Completed",
      kind: "historical",
    }));

    const plannedCampaigns = (oldData.campaigns ?? []).filter(
      (c) => c.kind === "plan"
    );

    const nextData: AppData = {
      campaigns: [...historicalCampaigns, ...plannedCampaigns],
      tasks: oldData.tasks ?? SEED.tasks,
      settings: {
        identifiedPeople: source.totals.identifiedPeople,
        targets: {
          identified: source.targets.identified,
          registrations: source.targets.registrations,
          attendees: source.targets.attendees,
          budget: source.targets.budget,
        },
        nextEdition: SEED.settings.nextEdition,
      },
      sourceTotals: {
        attendees: source.totals.attendees,
        registeredAttendees: source.totals.registeredAttendees,
        unattributedAttendees: source.totals.unattributedAttendees,
        verifiedAdmissionEvents: source.totals.verifiedAdmissionEvents,
        spend: source.totals.spend,
        registeredPeople: source.totals.registeredPeople,
        registrationRecords: source.totals.registrationRecords,
        snapshot: source.metadata.snapshot,
      },
    };

    localStorage.setItem(KEY, JSON.stringify(nextData));
    return nextData;
  } catch (error) {
    console.error("Dataset loading failed:", error);

    if (oldData.campaigns && oldData.settings) {
      return oldData as AppData;
    }

    return SEED;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(SEED);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadInitialData().then((loaded) => {
      if (!cancelled) {
        setData(loaded);
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const update = (fn: (d: AppData) => AppData) =>
    setData((d) => {
      const next = fn(d);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });

  const upsert = <T extends { id: string }>(list: T[], item: T) =>
    list.some((x) => x.id === item.id)
      ? list.map((x) => (x.id === item.id ? item : x))
      : [...list, item];

  const store: Store = {
    data,
    ready,
    upsertCampaign: (c) =>
      update((d) => ({ ...d, campaigns: upsert(d.campaigns, c) })),
    deleteCampaign: (id) =>
      update((d) => ({
        ...d,
        campaigns: d.campaigns.filter((c) => c.id !== id),
      })),
    upsertTask: (t) =>
      update((d) => ({ ...d, tasks: upsert(d.tasks, t) })),
    deleteTask: (id) =>
      update((d) => ({
        ...d,
        tasks: d.tasks.filter((t) => t.id !== id),
      })),
    reset: () => update(() => SEED),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
