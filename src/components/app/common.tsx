import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useStore } from "@/lib/store";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex shrink-0 gap-2">{actions}</div>
    </div>
  );
}

export function KindBadge({ kind }: { kind: "historical" | "plan" | "forecast" | "assumption" }) {
  const map = {
    historical: ["Historical · synthetic", "bg-secondary text-secondary-foreground"],
    plan: ["Plan", "bg-accent text-accent-foreground"],
    forecast: ["Forecast", "bg-chart-2/15 text-chart-2"],
    assumption: ["Assumption", "bg-warning/20 text-foreground"],
  } as const;
  const [label, cls] = map[kind];
  return <Badge variant="outline" className={`shrink-0 whitespace-nowrap border-transparent font-medium ${cls}`}>{label}</Badge>;
}

export function Ready({ children }: { children: ReactNode }) {
  const { ready } = useStore();
  if (!ready)
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  return <>{children}</>;
}
