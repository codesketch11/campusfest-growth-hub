# CampusFest Growth OS

Attendee-growth command center for a fictional Delhi NCR college festival (RISA Labs Growth APM assignment).

> **Data notice.** All CampusFest 2025 figures are **synthetic** and **attribution-based, not causal**. Per-campaign registration and budget splits are synthetic allocations. Next-edition targets (3,000 base / 4,000 stretch) and venue capacity (5,000) are **assumptions**; spend projections are **forecasts**. The UI labels each.

## Modules
- **Overview** – KPIs vs targets, funnel, cost per attendee, campaign table, next-edition forecast.
- **Campaign Manager** – create / edit / delete campaigns, filters, reset demo data.
- **Task Manager** – create / edit / delete tasks with owner, deadline, priority, status.
- **AI Growth Analyst** – chat grounded in the live app data and calculated metrics. Proposes tasks; creates them only after you click *Confirm*.

## Setup
```bash
bun install
bun run dev        # http://localhost:8080
bunx vitest run    # metric tests
```
**AI provider.** The analyst calls the Lovable AI Gateway server-side (`src/lib/analyst.functions.ts`) using `LOVABLE_API_KEY`. If the key is missing or the call fails, a rule-based, data-grounded fallback (`fallbackAnswer` in `src/lib/metrics.ts`) answers instead — every reply is labeled with its source.

**Storage.** Data persists in browser `localStorage` (key `campusfest-growth-os-v1`). The store in `src/lib/store.tsx` is the single swap point for a database.

## Demo workflow
1. Overview: Paid Social is flagged red (₹93,000 ÷ 340 = ₹274/attendee vs ₹142 blended).
2. Analyst: ask "Why does Paid Social have a high cost per attendee?" then "Recommend a budget reallocation toward Student Referrals and College Partnerships".
3. Ask "Create a task to run a staged Paid Social budget shift" → confirm → see it in Tasks.
4. Edit a campaign; the dashboard and analyst context update instantly.
