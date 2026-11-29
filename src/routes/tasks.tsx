import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bot, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Ready } from "@/components/app/common";
import { newId, useStore } from "@/lib/store";
import { PRIORITIES, TASK_STATUSES, type Task } from "@/lib/types";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Tasks · CampusFest Growth OS" },
      { name: "description", content: "Owners, deadlines and priorities for CampusFest growth work." },
      { property: "og:title", content: "Tasks · CampusFest Growth OS" },
      { property: "og:description", content: "Owners, deadlines and priorities for CampusFest growth work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tasks,
});

const blank = (): Task => ({ id: newId(), title: "", owner: "", deadline: "", priority: "Medium", status: "To do", source: "manual" });
const prioCls = { High: "bg-destructive/15 text-destructive", Medium: "bg-warning/25 text-foreground", Low: "bg-secondary text-secondary-foreground" } as const;

function Tasks() {
  const [editing, setEditing] = useState<Task | null>(null);
  return (
    <>
      <PageHeader title="Task Manager" subtitle="Growth actions with owners and deadlines. AI-suggested tasks are added only after you confirm."
        actions={<Button onClick={() => setEditing(blank())}><Plus /> New task</Button>} />
      <Ready><TaskTable onEdit={setEditing} /></Ready>
      {editing && <TaskDialog key={editing.id} initial={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function TaskTable({ onEdit }: { onEdit: (t: Task) => void }) {
  const { data, deleteTask, upsertTask } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [prio, setPrio] = useState("all");
  const rows = data.tasks
    .filter((t) => (status === "all" || t.status === status) && (prio === "all" || t.priority === prio) && (t.title + t.owner).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.deadline || "9").localeCompare(b.deadline || "9"));
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Search title or owner…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          <Select value={prio} onValueChange={setPrio}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All priorities</SelectItem>{PRIORITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Task</TableHead><TableHead>Owner</TableHead><TableHead>Deadline</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No tasks match these filters.</TableCell></TableRow>}
              {rows.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="max-w-md font-medium"><div className="flex items-center gap-2">{t.source === "ai" && <Bot className="size-4 shrink-0 text-primary" aria-label="Created from analyst" />}<span>{t.title}</span></div></TableCell>
                  <TableCell>{t.owner}</TableCell>
                  <TableCell>{t.deadline || "—"}</TableCell>
                  <TableCell><Badge variant="outline" className={`border-transparent ${prioCls[t.priority]}`}>{t.priority}</Badge></TableCell>
                  <TableCell>
                    <Select value={t.status} onValueChange={(v) => upsertTask({ ...t, status: v as Task["status"] })}>
                      <SelectTrigger className="h-8 w-32" aria-label="Status"><SelectValue /></SelectTrigger>
                      <SelectContent>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell><div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" aria-label="Edit task" onClick={() => onEdit(t)}><Pencil /></Button>
                    <Button size="icon" variant="ghost" aria-label="Delete task" onClick={() => { if (confirm("Delete this task?")) { deleteTask(t.id); toast.success("Task deleted"); } }}><Trash2 /></Button>
                  </div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function TaskDialog({ initial, onClose }: { initial: Task; onClose: () => void }) {
  const { data, upsertTask } = useStore();
  const [t, setT] = useState(initial);
  const isNew = !data.tasks.some((x) => x.id === initial.id);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{isNew ? "New task" : "Edit task"}</DialogTitle></DialogHeader>
        <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); if (!t.title.trim()) return; upsertTask({ ...t, title: t.title.trim() }); toast.success(isNew ? "Task created" : "Task updated"); onClose(); }}>
          <div className="col-span-2 space-y-1"><Label htmlFor="title">Title</Label><Input id="title" value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="owner">Owner</Label><Input id="owner" value={t.owner} onChange={(e) => setT({ ...t, owner: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="deadline">Deadline</Label><Input id="deadline" type="date" value={t.deadline} onChange={(e) => setT({ ...t, deadline: e.target.value })} /></div>
          <div className="space-y-1"><Label>Priority</Label><Select value={t.priority} onValueChange={(v) => setT({ ...t, priority: v as Task["priority"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PRIORITIES.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1"><Label>Status</Label><Select value={t.status} onValueChange={(v) => setT({ ...t, status: v as Task["status"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{TASK_STATUSES.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
          <DialogFooter className="col-span-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!t.title.trim()}>Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
