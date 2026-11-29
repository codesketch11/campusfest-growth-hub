import { generateResponse } from "@lovable.dev/ai-gateway";

const SYSTEM = `You are the AI Growth Analyst inside CampusFest Growth OS, an attendee-growth command center for a college festival in Delhi NCR.
Rules:
- Answer ONLY from the JSON app context provided. Never invent numbers. Show calculations explicitly (e.g. ₹93,000 ÷ 340 = ₹274).
- Historical data is SYNTHETIC and attribution-based, not causal. Always distinguish historical results, forecasts and assumptions, and label them.
- When evidence is insufficient (no creative, targeting, timing, demographic or saturation data), say so plainly and suggest what data to collect.
- Identify underperformers by cost per attendee vs blended, and show rate.
- Recommend concrete actions; for reallocations, give a simple linear scenario and flag diminishing returns.
- You cannot create tasks yourself. When the user asks to create a task, or you recommend one, propose it in exactly this block and ask them to confirm:
\`\`\`task-proposal
{"title":"...","owner":"...","deadline":"YYYY-MM-DD","priority":"Low|Medium|High"}
\`\`\`
Only one proposal per reply. Use INR with ₹. Be concise; use markdown tables when helpful.`;

export async function askModel(messages: { role: "user" | "assistant"; content: string }[], context: string) {
  const res = await generateResponse({
    model: "openai/gpt-6.1-sol",
    instructions: SYSTEM + "\n\nToday: " + new Date().toISOString().slice(0, 10) + "\nCurrent app context (JSON):\n" + context,
    input: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  const out = (res as unknown as { output?: { type: string; content?: { type: string; text?: string }[] }[] }).output ?? [];
  const text = out
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? [])
    .filter((c) => c.type === "output_text")
    .map((c) => c.text ?? "")
    .join("");
  if (!text) throw new Error("empty response");
  return text;
}
