import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { KindBadge, PageHeader, Ready } from "@/components/app/common";
import { newId, useStore } from "@/lib/store";
import { computeMetrics, inr, pct } from "@/lib/metrics";
import { CAMPAIGN_STATUSES, CHANNELS, type Campaign } from "@/lib/types";

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title: "Campaigns · CampusFest Growth OS" },
      { name: "description", content: "Create, edit and track CampusFest marketing campaigns." },
      { property: "og:title", content: "Campaigns · CampusFest Growth OS" },
      { property: "og:description", content: "Create, edit and track CampusFest marketing campaigns." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Campaigns,
});

const blank = (): Campaign => ({ id: newId(), name: "", channel: "Referrals", budget: 0, spend: 0, registrations: 0, attendees: 0, owner: "", status: "Planned", kind: "plan" });

function Campaigns() {
  const [editing, setEditing] = useState<Campaign | null>(null);
  return (
    <>
      <PageHeader title="Campaign Manager" subtitle="Seeded rows are synthetic 2025 history; new rows are next-edition plans."
        actions={<Button onClick={() => setEditing(blank())}><Plus /> New campaign</Button>} />
      <Ready><CampaignTable onEdit={setEditing} /></Ready>
      {editing && <CampaignDialog key={editing.id} initial={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function CampaignTable({ onEdit }: { onEdit: (c: Campaign) => void }) {
  const { data, deleteCampaign, reset } = useStore();
  const m = computeMetrics(data);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const rows = m.campaigns.filter((c) =>
    (status === "all" || c.status === status) && (kind === "all" || c.kind === kind) &&
    (c.name + c.owner + c.channel).toLowerCase().includes(q.toLowerCase()));
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Search name, owner, channel…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{CAMPAIGN_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Historical & plan</SelectItem><SelectItem value="historical">Historical only</SelectItem><SelectItem value="plan">Plan only</SelectItem></SelectContent>
          </Select>
          <Button variant="ghost" className="ml-auto" onClick={() => { if (confirm("Restore the original seed data? Your edits will be lost.")) { reset(); toast.success("Seed data restored"); } }}>Reset demo data</Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Campaign</TableHead><TableHead>Channel</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead>
                <TableHead className="text-right">Budget</TableHead><TableHead className="text-right">Spend</TableHead>
                <TableHead className="text-right">Regs</TableHead><TableHead className="text-right">Attendees</TableHead>
                <TableHead className="text-right">₹/attendee</TableHead><TableHead className="text-right">Budget used</TableHead><TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && <TableRow><TableCell colSpan={11} className="py-8 text-center text-muted-foreground">No campaigns match these filters.</TableCell></TableRow>}
              {rows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium"><div className="flex flex-col gap-1">{c.name}<KindBadge kind={c.kind} /></div></TableCell>
                  <TableCell>{c.channel}</TableCell><TableCell>{c.owner}</TableCell><TableCell>{c.status}</TableCell>
                  <TableCell className="text-right">{inr(c.budget)}</TableCell><TableCell className="text-right">{inr(c.spend)}</TableCell>
                  <TableCell className="text-right">{c.registrations}</TableCell><TableCell className="text-right">{c.attendees}</TableCell>
                  <TableCell className="text-right">{Number.isFinite(c.cpa) ? inr(c.cpa) : "—"}</TableCell>
                  <TableCell className="text-right">{pct(c.budgetUse)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => onEdit(c)}><Pencil /></Button>
                      <Button size="icon" variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => { if (confirm(`Delete ${c.name}?`)) { deleteCampaign(c.id); toast.success("Campaign deleted"); } }}><Trash2 /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function CampaignDialog({ initial, onClose }: { initial: Campaign; onClose: () => void }) {
  const { data, upsertCampaign } = useStore();
  const [c, setC] = useState(initial);
  const isNew = !data.campaigns.some((x) => x.id === initial.id);
  const num = (k: "budget" | "spend" | "registrations" | "attendees") => (
    <div className="space-y-1">
      <Label htmlFor={k} className="capitalize">{k}</Label>
      <Input id={k} type="number" min={0} value={c[k]} onChange={(e) => setC({ ...c, [k]: Math.max(0, Number(e.target.value)) })} />
    </div>
  );
  const error = !c.name.trim() ? "Name is required" : c.attendees > c.registrations && c.registrations > 0 ? "Attendees cannot exceed registrations" : null;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{isNew ? "New campaign" : "Edit campaign"}</DialogTitle></DialogHeader>
        <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); if (error) return; upsertCampaign({ ...c, name: c.name.trim() }); toast.success(isNew ? "Campaign created" : "Campaign updated"); onClose(); }}>
          <div className="col-span-2 space-y-1"><Label htmlFor="name">Name</Label><Input id="name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></div>
          <div className="space-y-1"><Label>Channel</Label>
            <Select value={c.channel} onValueChange={(v) => setC({ ...c, channel: v as Campaign["channel"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CHANNELS.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1"><Label>Status</Label>
            <Select value={c.status} onValueChange={(v) => setC({ ...c, status: v as Campaign["status"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CAMPAIGN_STATUSES.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1"><Label htmlFor="owner">Owner</Label><Input id="owner" value={c.owner} onChange={(e) => setC({ ...c, owner: e.target.value })} /></div>
          <div className="space-y-1"><Label>Data type</Label>
            <Select value={c.kind} onValueChange={(v) => setC({ ...c, kind: v as Campaign["kind"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plan">Plan (next edition)</SelectItem><SelectItem value="historical">Historical (synthetic 2025)</SelectItem></SelectContent></Select>
          </div>
          {num("budget")}{num("spend")}{num("registrations")}{num("attendees")}
          {error && <p className="col-span-2 text-sm text-destructive">{error}</p>}
          <DialogFooter className="col-span-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!!error}>Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
