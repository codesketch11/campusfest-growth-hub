import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, LineChart, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/app/common";
import { newId, useStore } from "@/lib/store";
import { askAnalyst } from "@/lib/analyst.functions";
import { buildContext, fallbackAnswer, parseTaskProposal } from "@/lib/metrics";

export const Route = createFileRoute("/analyst")({
  head: () => ({
    meta: [
      { title: "AI Growth Analyst · CampusFest Growth OS" },
      { name: "description", content: "Ask data-grounded questions about CampusFest growth." },
      { property: "og:title", content: "AI Growth Analyst · CampusFest Growth OS" },
      { property: "og:description", content: "Ask data-grounded questions about CampusFest growth." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analyst,
});

interface Msg { id: string; role: "user" | "assistant"; content: string; source?: "ai" | "fallback"; proposal?: "pending" | "created" | "dismissed" }

const DEMO = [
  "Why does Paid Social have a high cost per attendee?",
  "Recommend a budget reallocation toward Student Referrals and College Partnerships",
  "Which campaigns are underperforming and why?",
  "Create a task to run a staged Paid Social budget shift",
];

function Analyst() {
  const { data, upsertTask } = useStore();
  const ask = useServerFn(askAnalyst);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => { if (!busy) taRef.current?.focus(); }, [busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...msgs, { id: newId(), role: "user" as const, content: q }];
    setMsgs(history);
    setInput("");
    setBusy(true);
    let content: string, source: "ai" | "fallback";
    try {
      const res = await ask({ data: { messages: history.slice(-20).map(({ role, content }) => ({ role, content })), context: JSON.stringify(buildContext(data)) } });
      if (res.text) { content = res.text; source = "ai"; } else { content = fallbackAnswer(q, data); source = "fallback"; }
    } catch {
      content = fallbackAnswer(q, data); source = "fallback";
    }
    setMsgs((m) => [...m, { id: newId(), role: "assistant", content, source, ...(parseTaskProposal(content) ? { proposal: "pending" as const } : {}) }]);
    setBusy(false);
  }

  function resolve(msg: Msg, accept: boolean) {
    const p = parseTaskProposal(msg.content);
    if (accept && p) { upsertTask({ ...p, id: newId(), status: "To do" }); toast.success("Task created in Task Manager"); }
    setMsgs((m) => m.map((x) => (x.id === msg.id ? { ...x, proposal: accept ? "created" : "dismissed" } : x)));
  }

  return (
    <>
      <PageHeader title="AI Growth Analyst" subtitle="Answers from live app data. Historical figures are synthetic and attribution-based; forecasts are labeled." />
      <Card className="flex h-[calc(100vh-14rem)] min-h-[480px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-4 md:p-6">
          {msgs.length === 0 && (
            <div className="mx-auto max-w-xl py-8 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground"><LineChart className="size-6" /></div>
              <h2 className="mt-4 font-display text-xl font-semibold">What should we grow next?</h2>
              <p className="mt-1 text-sm text-muted-foreground">I read your current campaigns, tasks, targets and calculated metrics.</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {DEMO.map((d) => <Button key={d} variant="outline" className="h-auto whitespace-normal py-3 text-left" onClick={() => send(d)}>{d}</Button>)}
              </div>
            </div>
          )}
          {msgs.map((m) => m.role === "user" ? (
            <div key={m.id} className="flex justify-end"><div className="max-w-[80%] rounded-2xl rounded-br-sm bg-sidebar px-4 py-2 text-sm text-sidebar-foreground">{m.content}</div></div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><LineChart className="size-4" /></div>
              <div className="min-w-0 flex-1">
                <div className="prose prose-sm max-w-none text-sm text-foreground [&_table]:my-2 [&_table]:w-full [&_td]:border [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:bg-muted [&_th]:px-2 [&_th]:py-1 [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_pre]:hidden">
                  <MD text={m.content} />
                </div>
                {m.proposal && <ProposalCard msg={m} onResolve={resolve} />}
                <Badge variant="outline" className="mt-2 text-[10px]">{m.source === "ai" ? "AI model · grounded in app data" : "Rule-based fallback"}</Badge>
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="grid size-8 place-items-center rounded-lg bg-primary/15"><LineChart className="size-4 animate-pulse text-primary" /></div>
              Analysing current data…
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form className="border-t p-3" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
          <div className="flex items-end gap-2 rounded-xl border bg-background p-2 focus-within:ring-2 focus-within:ring-ring">
            <Textarea ref={taRef} aria-label="Message the analyst" placeholder="Ask about funnel, CPA, reallocation, tasks…" value={input} rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }}
              className="max-h-40 min-h-10 resize-none border-0 shadow-none focus-visible:ring-0" />
            <Button type="submit" size="icon" aria-label="Send" disabled={busy || !input.trim()}><ArrowUp /></Button>
          </div>
        </form>
      </Card>
    </>
  );
}

function MD({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{text.replace(/```task-proposal[\s\S]*?```/g, "")}</ReactMarkdown>;
}

function ProposalCard({ msg, onResolve }: { msg: Msg; onResolve: (m: Msg, ok: boolean) => void }) {
  const p = parseTaskProposal(msg.content);
  if (!p) return null;
  return (
    <div className="mt-3 rounded-lg border border-primary/40 bg-accent/40 p-3 text-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-accent-foreground">Proposed task</div>
      <div className="mt-1 font-medium">{p.title}</div>
      <div className="text-xs text-muted-foreground">{p.owner} · due {p.deadline || "—"} · {p.priority} priority</div>
      {msg.proposal === "pending" ? (
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => onResolve(msg, true)}><Check /> Confirm & create</Button>
          <Button size="sm" variant="outline" onClick={() => onResolve(msg, false)}><X /> Dismiss</Button>
        </div>
      ) : (
        <div className="mt-2 text-xs font-medium">{msg.proposal === "created" ? "✓ Created in Task Manager" : "Dismissed — no task created"}</div>
      )}
    </div>
  );
}
