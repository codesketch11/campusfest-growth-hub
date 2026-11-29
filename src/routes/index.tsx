import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, Funnel, FunnelChart, LabelList } from "recharts";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { KindBadge, PageHeader, Ready } from "@/components/app/common";
import { useStore } from "@/lib/store";
import { computeMetrics, forecastAtSpend, inr, pct } from "@/lib/metrics";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · CampusFest Growth OS" },
      { name: "description", content: "Funnel, targets and campaign performance for CampusFest." },
      { property: "og:title", content: "Overview · CampusFest Growth OS" },
      { property: "og:description", content: "Funnel, targets and campaign performance for CampusFest." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Overview() {
  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="CampusFest 2025 historical results (synthetic, attribution-based) and next-edition planning."
        actions={<Button asChild><Link to="/analyst">Ask the analyst <ArrowRight /></Link></Button>}
      />
      <Ready><Dashboard /></Ready>
    </>
  );
}

function Dashboard() {
  const { data } = useStore();
  const m = computeMetrics(data);
  const hist = m.campaigns.filter((c) => c.kind === "historical");
  const kpis = [
    { label: "Identified external people", value: m.totals.identified.toLocaleString("en-IN"), target: m.targets.identified, actual: m.totals.identified, att: m.attainment.identified },
    { label: "External registrations", value: m.totals.registrations.toLocaleString("en-IN"), target: m.targets.registrations, actual: m.totals.registrations, att: m.attainment.registrations },
    { label: "Unique verified attendees", value: m.totals.attendees.toLocaleString("en-IN"), target: m.targets.attendees, actual: m.totals.attendees, att: m.attainment.attendees },
    { label: "Marketing spend", value: inr(m.totals.spend), target: m.targets.budget, actual: m.totals.spend, att: m.attainment.budget, money: true },
  ];
  const funnel = [
    { name: "Identified", value: m.totals.identified, fill: "var(--chart-2)" },
    { name: "Registered", value: m.totals.registrations, fill: "var(--chart-1)" },
    { name: "Registered attendees", value: m.totals.registeredAttendees, fill: "var(--chart-3)" },
  ];
  const cpaData = [...hist].sort((a, b) => a.cpa - b.cpa).map((c) => ({ name: c.name, cpa: Math.round(c.cpa), under: m.underperformers.some((u) => u.id === c.id) }));
  const ne = m.nextEdition;
  const baseSpend = Math.round(ne.base * m.blendedCpa);
  const stretchSpend = Math.round(ne.stretch * m.blendedCpa);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardHeader className="pb-2">
              <CardDescription className="flex flex-col items-start gap-1.5"><KindBadge kind="historical" />{k.label}</CardDescription>
              <CardTitle className="font-display text-3xl">{k.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={Math.min(100, (k.att || 0) * 100)} />
              <p className="mt-2 text-xs text-muted-foreground">
                {pct(k.att)} of {k.money ? "budget" : "target"} {k.money ? inr(k.target) : k.target.toLocaleString("en-IN")}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Funnel conversion</CardTitle>
            <CardDescription>
              Identified → registered {pct(m.funnel.identifiedToRegistered)} · registered → attended {pct(m.funnel.registeredToAttended)} · 125 additional unregistered attendees
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer>
              <FunnelChart>
                <Tooltip />
                <Funnel dataKey="value" data={funnel} isAnimationActive={false}>
                  <LabelList position="center" fill="var(--primary-foreground)" dataKey="name" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-display">Cost per attendee by campaign</CardTitle>
            <CardDescription>Blended {inr(m.blendedCpa)}. Red = more than 1.2× blended (attribution-based).</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer>
              <BarChart data={cpaData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis type="number" tickFormatter={(v: number) => "₹" + v} fontSize={12} />
                <YAxis type="category" dataKey="name" width={130} fontSize={12} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Bar dataKey="cpa" radius={4} isAnimationActive={false}>
                  {cpaData.map((d) => <Cell key={d.name} fill={d.under ? "var(--chart-5)" : "var(--chart-1)"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-display">Campaign performance</CardTitle>
            <CardDescription>All campaigns, live from the Campaign Manager.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign</TableHead><TableHead className="text-right">Spend</TableHead>
                  <TableHead className="text-right">Regs</TableHead><TableHead className="text-right">Attendees</TableHead>
                  <TableHead className="text-right">₹/attendee</TableHead><TableHead className="text-right">Show rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {m.campaigns.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">{c.name}{c.kind === "plan" && <KindBadge kind="plan" />}</div>
                    </TableCell>
                    <TableCell className="text-right">{inr(c.spend)}</TableCell>
                    <TableCell className="text-right">{c.registrations}</TableCell>
                    <TableCell className="text-right">{c.attendees}</TableCell>
                    <TableCell className={`text-right ${m.underperformers.some((u) => u.id === c.id) ? "font-semibold text-destructive" : ""}`}>{Number.isFinite(c.cpa) ? inr(c.cpa) : "—"}</TableCell>
                    <TableCell className="text-right">{pct(c.showRate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Spend vs attendees</CardTitle>
            <CardDescription>Bubble size = registrations.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <ScatterChart margin={{ left: 0, right: 10 }}>
                <CartesianGrid stroke="var(--border)" />
                <XAxis type="number" dataKey="spend" name="Spend" tickFormatter={(v: number) => v / 1000 + "k"} fontSize={12} />
                <YAxis type="number" dataKey="attendees" name="Attendees" fontSize={12} />
                <ZAxis type="number" dataKey="registrations" range={[60, 400]} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} content={({ payload }) => {
                  const p = payload?.[0]?.payload as { name: string; spend: number; attendees: number } | undefined;
                  return p ? <div className="rounded-md border bg-popover p-2 text-xs shadow-sm"><b>{p.name}</b><br />{inr(p.spend)} · {p.attendees} attendees</div> : null;
                }} />
                <Scatter data={hist} fill="var(--chart-2)" isAnimationActive={false} />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 font-display">Next edition <KindBadge kind="assumption" /><KindBadge kind="forecast" /></CardTitle>
          <CardDescription>Proposed targets and an illustrative linear forecast — not results.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Base target", v: ne.base, spend: baseSpend },
            { label: "Stretch target", v: ne.stretch, spend: stretchSpend },
          ].map((t) => (
            <div key={t.label} className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">{t.label} (proposed)</div>
              <div className="font-display text-2xl font-semibold">{t.v.toLocaleString("en-IN")} attendees</div>
              <p className="mt-1 text-xs text-muted-foreground">
                +{pct(t.v / m.totals.attendees - 1)} vs 2025. At 2025 blended {inr(m.blendedCpa)}/attendee ≈ {inr(t.spend)} spend (forecast).
              </p>
            </div>
          ))}
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">Venue capacity (assumed)</div>
            <div className="font-display text-2xl font-semibold">{ne.venueCapacity.toLocaleString("en-IN")}</div>
            <p className="mt-1 text-xs text-muted-foreground">Stretch uses {pct(ne.stretch / ne.venueCapacity)} of capacity. Current budget {inr(m.targets.budget)} buys ≈ {forecastAtSpend(m, m.targets.budget).toLocaleString("en-IN")} attendees at blended CPA.</p>
          </div>
          {m.underperformers.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm md:col-span-3">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <span>
                {m.underperformers.map((u) => `${u.name} (${inr(u.cpa)}/attendee)`).join(", ")} cost more than 1.2× the blended rate.{" "}
                <Link to="/analyst" className="font-medium underline">Diagnose with the analyst</Link>
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
