import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SEED, type AppData, type Campaign, type Task } from "./types";

const KEY = "campusfest-growth-os-v1";

interface Store {
  data: AppData;
  ready: boolean;
  upsertCampaign: (c: Campaign) => void;
  deleteCampaign: (id: string) => void;
  upsertTask: (t: Task) => void;
  deleteTask: (id: string) => void;
  reset: () => void;
}
const Ctx = createContext<Store | null>(null);

export const newId = () => Math.random().toString(36).slice(2, 10);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(SEED);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData(JSON.parse(raw) as AppData);
    } catch { /* corrupted storage: keep seed */ }
    setReady(true);
  }, []);
  const update = (fn: (d: AppData) => AppData) =>
    setData((d) => {
      const next = fn(d);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  const upsert = <T extends { id: string }>(list: T[], item: T) =>
    list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
  const store: Store = {
    data, ready,
    upsertCampaign: (c) => update((d) => ({ ...d, campaigns: upsert(d.campaigns, c) })),
    deleteCampaign: (id) => update((d) => ({ ...d, campaigns: d.campaigns.filter((c) => c.id !== id) })),
    upsertTask: (t) => update((d) => ({ ...d, tasks: upsert(d.tasks, t) })),
    deleteTask: (id) => update((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) })),
    reset: () => update(() => SEED),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
