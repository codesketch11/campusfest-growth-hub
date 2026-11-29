# CampusFest Growth OS --- README

**Owner:** Tushar Kamble\
**Assignment:** RISA Labs Growth APM --- Challenge A: Attendee Growth\
**City:** Delhi NCR\
**Live product:** https://campusfest-growth-hub.vercel.app\
**Repository:** https://github.com/codesketch11/campusfest-growth-hub

> CampusFest 2025 and all records in the supplied attendee workbook are
> fictional/synthetic. Historical metrics below are derived from that
> synthetic workbook. Next-edition targets, test budgets, contribution
> estimates, thresholds and venue capacity are planning assumptions, not
> observed outcomes.

## 1. Executive summary

The goal is to maximize **unique verified external visitors**, not
registrations or impressions. The dashboard-aligned historical snapshot
contains **2,050 unique verified external visitors**: 1,925 with a
recorded first-touch campaign and 125 unattributed/unregistered
visitors. The next-edition ambition is **3,000 visitors (base)** and
**4,000 (stretch)**, subject to validating venue capacity and demand.

Delhi NCR supports a campus-led acquisition model. Delhi's Economic
Survey 2023--24 reports 232 higher-education institutions and 11.33 lakh
enrolments in 2021--22. DMRC describes a network of about 416 km and 303
stations reaching Noida, Ghaziabad, Gurugram and Faridabad. These facts
support a broad multi-campus catchment and regional access; they do not
prove demand or venue suitability.

## 2. Assignment scope and deliverables

Selected track: **Challenge A --- Attendee Growth**.

-   Three-slide strategy PDF:
    `Tushar_Kamble_CampusFest_Growth_Strategy_FINAL.pdf` (exactly 3
    slides).
-   Editable presentation:
    `Tushar_Kamble_CampusFest_Growth_Strategy.pptx`.
-   Working product: https://campusfest-growth-hub.vercel.app
-   Source repository:
    https://github.com/codesketch11/campusfest-growth-hub

## 3. Data sources and methodology

### Files

-   `IIT BHU - RISA Labs Growth APM Assignment.pdf` --- official brief.
-   `Attendee Dataset.xlsx` --- selected Challenge A source; retained at
    `public/datasets/attendee-dataset.xlsx`.
-   `Sponsor Dataset (1).xlsx` --- not used because the selected track
    is attendee growth.
-   `public/datasets/dashboard-data.json` --- normalized source-derived
    snapshot.

### Rules

-   The workbook describes CampusFest 2025 as a fictional two-day event
    (12--13 April 2025); all people and campaign activity are synthetic.
-   Join by stable IDs (`person_id`, `registration_id`, `campaign_id`),
    not display names.
-   Deduplicate exact repeated source IDs caused by import retries.
-   For historical snapshots, use only records eligible by the snapshot
    timestamp and the latest eligible full-state registration-history
    row per registration.
-   Count distinct people by `person_id`; multiple check-in attempts are
    not multiple attendees.
-   Verified admission requires `result = admitted` and
    `verification = verified`.
-   Count external people for attendee targets; exclude internal, staff
    and test records.
-   Daily impressions/reach/clicks/sessions are anonymous platform
    activity; summed reported reach is not globally unique people.
-   Registration counts use the registration campaign source; attendee
    attribution uses `people.first_campaign_id` (first-touch). These
    fields differ and are not causal evidence.

### Snapshot alignment

The deployed dashboard uses the **13 April 2025 end-of-day Asia/Kolkata
snapshot** so its KPI cards and campaign values align with the live
product. The workbook's later 20 April snapshot includes additional
posted activity and credits; do not mix those later totals into the 13
April dashboard figures. This README and the strategy PDF use the
dashboard-aligned 13 April snapshot for headline historical metrics.

## 4. Historical baseline and calculations

  ------------------------------------------------------------------------------
  Metric                                            Result Definition
  --------------------------- ---------------------------- ---------------------
  Identified external people                         3,625 Distinct external
                                                           people identified by
                                                           snapshot

  Distinct external                                  2,800 Distinct external
  registrations                                            people with a
                                                           registration record

  Latest confirmed                                   2,500 Latest eligible
  registrations                                            status per
                                                           registration

  Unique verified external                           2,050 Distinct external
  visitors                                                 people with ≥1
                                                           admitted + verified
                                                           check-in

  Registered first-touch                             1,925 Verified visitors
  attributed visitors                                      with first-touch
                                                           campaign

  Unregistered/unattributed                            125 2,050 − 1,925
  visitors                                                 

  Marketing spend                                 ₹276,500 Net posted campaign
                                                           spend through 13
                                                           April

  Approved event budget                           ₹300,000 Latest applicable
                                                           event-wide budget

  Remaining budget                                 ₹23,500 ₹300,000 − ₹276,500
  ------------------------------------------------------------------------------

### Funnel

-   Identified → registered: `2,800 / 3,625 = 77.24%`.
-   Registered → registered verified attendee: `1,925 / 2,800 = 68.75%`.
-   Identified → unique verified visitor: `2,050 / 3,625 = 56.55%`.
-   Registered visitors / all verified visitors:
    `1,925 / 2,050 = 93.90%`.
-   Unregistered/unattributed visitors / all verified visitors:
    `125 / 2,050 = 6.10%`.

**Denominator note:** Total unique verified visitors = 2,050. The 1,925
figure is the registered, first-touch campaign-attributed subset. The
app's registered-to-attended conversion is 1,925 / 2,800 = 68.75%, not
2,050 / 2,800, because 125 visitors were unregistered/unattributed.

### Unit economics

-   Blended cost per unique verified visitor:
    `₹276,500 / 2,050 = ₹134.88`.
-   Cost per registered first-touch attributed visitor:
    `₹276,500 / 1,925 = ₹143.64`.
-   Cost per registration: `₹276,500 / 2,800 = ₹98.75`.
-   Budget utilization: `₹276,500 / ₹300,000 = 92.17%`.
-   Remaining budget: `₹23,500`.

### Revised historical targets

  Metric                         Revised target           Actual   Achievement
  ---------------------------- ---------------- ---------------- -------------
  Identified external people              3,600            3,625        100.7%
  Registrations                           3,200            2,800         87.5%
  Unique external visitors                2,200            2,050         93.2%
  Marketing budget                     ₹300,000   ₹276,500 spent   92.2% spent

## 5. Campaign performance and prioritization

Campaign attendance uses first-touch attribution; registration counts
use registration-source attribution. The fields are not a matched
cohort. Therefore, attendee/registration ratios below are **descriptive
comparisons**, not true show rates or cohort conversion. Attribution
does not prove incremental lift.

  -------------------------------------------------------------------------------------
  Campaign              Spend   Registrations   First-touch       Cost /    Descriptive
                                                   visitors   attributed     attendee /
                                                                 visitor   registration
  -------------- ------------ --------------- ------------- ------------ --------------
  Student             ₹19,500             350           275       ₹70.91          78.6%
  Referrals                                                              

  Organic Search      ₹14,000             250           195       ₹71.79          78.0%

  College             ₹31,000             450           385       ₹80.52          85.6%
  Partnerships                                                           

  Community           ₹16,000             200           165       ₹96.97          82.5%
  Groups                                                                 

  Campus              ₹42,000             520           390      ₹107.69          75.0%
  Ambassadors                                                            

  Paid Social         ₹93,000             680           340      ₹273.53          50.0%

  Creator             ₹61,000             350           175      ₹348.57          50.0%
  Partners                                                               
  -------------------------------------------------------------------------------------

### Five ranked bets

  ------------------------------------------------------------------------------------
             Rank Initiative      Base / stretch  Base / stretch First experiment
                                        visitors        test cap 
  --------------- -------------- --------------- --------------- ---------------------
                1 College            +300 / +600     ₹45k / ₹90k 10 campus-club
                  partnerships                                   pilots; campus links
                                                                 and check-in codes

                2 Student            +250 / +500     ₹35k / ₹70k Unique invite codes;
                  referral loop                                  reward after verified
                                                                 check-in

                3 Campus             +200 / +350     ₹30k / ₹55k QR-led ambassador
                  ambassadors                                    pods with weekly
                                                                 verified-attendance
                                                                 targets

                4 Organic            +100 / +300     ₹20k / ₹45k High-intent landing
                  search + CRO                                   pages, FAQs,
                                                                 transport and
                                                                 programme pages

                5 Community          +100 / +200     ₹20k / ₹40k Opt-in society groups
                  groups                                         with tracked links
                                                                 and opt-out controls

        **Total**                       **+950 /       **₹150k / 
                                        +1,950**         ₹300k** 
  ------------------------------------------------------------------------------------

College partnerships rank first for repeatable campus distribution and
the strongest descriptive attendee/registration ratio. Referrals rank
second on historical cost efficiency and incentive controllability.
Organic search is efficient but may take longer to scale. Community
groups are a bounded, low-cost test.

### Hold / rework

Paid Social and Creator Partners together use ₹154,000 / ₹276,500 =
**55.7% of spend** and contribute 515 / 1,925 = **26.8% of first-touch
attributed visitors**. Their historical CPAs are ₹273.53 and ₹348.57.
Hold broad scaling; run capped asset-level tests with unique UTMs and
matched registration/check-in cohorts.

## 6. Next-edition target model

-   **Base:** 3,000 unique verified external visitors (+46.3%
    vs. 2,050).
-   **Stretch:** 4,000 (+95.1%).
-   **Venue capacity:** 5,000 is an explicit planning assumption, not a
    source-workbook fact; validate venue quotes, usable capacity, safety
    and operations.

Using historical funnel ratios:

  ------------------------------------------------------------------------------
  Funnel stage                                    Base                   Stretch
  -------------------------- ------------------------- -------------------------
  Identified people required                   \~5,305                   \~7,073
  (56.55%                                              
  identified→visitor)                                  

  Registrations required                       \~4,098                   \~5,463
  (77.24%                                              
  identified→registration)                             

  Registered verified                          \~2,817                   \~3,756
  visitors (68.75%                                     
  registration→registered                              
  visitor)                                             

  Additional unregistered                        \~183                     \~244
  visitors at historical                               
  6.10% mix                                            

  **Total unique verified                    **3,000**                 **4,000**
  visitors**                                           
  ------------------------------------------------------------------------------

These are model outputs assuming historical ratios and visitor mix hold,
not guarantees.

### Budget model

-   Base incremental test cap: ₹150,000; plus ₹276,500 historical
    reference spend = ₹426,500 total modeled spend.
-   Stretch incremental test cap: ₹300,000; plus ₹276,500 historical
    reference spend = ₹576,500 total modeled spend.
-   Implied incremental CPA: `₹150,000 / 950 = ₹157.89` base;
    `₹300,000 / 1,950 = ₹153.85` stretch.
-   Modeled total CPA: `₹426,500 / 3,000 = ₹142.17` base;
    `₹576,500 / 4,000 = ₹144.13` stretch.

Incremental caps are proposed future test envelopes, not historical
campaign budgets. The source provides an event-wide budget, not approved
historical campaign budgets. This model assumes baseline spend repeats
and new test spend is incremental; finance approval and
diminishing-return checks are required.

## 7. Experiment design and thresholds

All thresholds are proposed operating rules. Future tests must use
cohort-matched campaign/creative IDs from click → registration →
verified check-in. Do not treat historical descriptive ratios as true
cohort show rates.

  -----------------------------------------------------------------------
  Initiative              Scale                   Change / stop
  ----------------------- ----------------------- -----------------------
  College partnerships    CPA ≤₹120; cohort show  \<20% activation by
                          ≥80%; ≥10 campuses      week 2: revise offer.
                          activated               CPA \>₹160 after 100
                                                  verified visitors: stop

  Student referrals       CPA ≤₹100; cohort show  CPA \>₹140 or
                          ≥75%; fraud \<3%        duplicate/fraud \>3%:
                                                  pause reward and audit

  Campus ambassadors      CPA ≤₹130; ≥25 verified \<10 by week 3:
                          visitors per pilot      retrain. CPA \>₹170
                          cohort                  after 75 verified
                                                  visitors: stop

  Organic search + CRO    Landing-session →       Starts \<20%: fix
                          registration-start      landing page. No lift
                          ≥25%; CPA ≤₹110         after 6 weeks: pause
                                                  incremental spend

  Community groups        CPA ≤₹120; cohort show  Opt-outs ≥10% or cohort
                          ≥80%; opt-outs \<10%    show \<65%: reduce
                                                  cadence / pause

  Paid Social + Creators  Capped asset-level      Stop after two failed
                          test; CPA \<₹180 and    creative/targeting
                          cohort show ≥70% after  cycles; no broad scale
                          100 verified visitors   
  -----------------------------------------------------------------------

Review leading indicators weekly and run two-week test cycles. Protect
capacity, validate venue access, avoid exam/fest calendar conflicts,
monitor referral fraud and community opt-outs, and stop spend when
cohort evidence misses thresholds.

## 8. Product: CampusFest Growth OS

**Live URL:** https://campusfest-growth-hub.vercel.app\
**Repository:** https://github.com/codesketch11/campusfest-growth-hub

### Implemented modules

1.  **Overview:** historical KPIs, deduplicated funnel, target progress,
    campaign cost comparison, campaign performance and next-edition
    planning.
2.  **Campaign Manager:** create, edit, delete and review campaign
    records; distinguish historical records from planned initiatives.
3.  **Task Manager:** create/edit/delete tasks and manage owners,
    deadlines, priority and status.
4.  **AI Growth Analyst:** answers from current app context, compares
    campaigns, identifies missing data, and proposes tasks requiring
    explicit user confirmation.

### Manual tests performed

-   Compared Creator Partners and College Partnerships; AI returned
    spend, registrations, first-touch visitors, cost per attributed
    visitor and attribution caveats.
-   Asked which individual video creative performed worst; AI correctly
    stated creative-level data was unavailable and described required
    instrumentation.
-   Asked AI to create a controlled creative-comparison task; it
    proposed a task and waited for confirmation. After confirmation, the
    task appeared in Task Manager.
-   Edited campaign/task records and refreshed; changes persisted in the
    browser.
-   Confirmed campaign edits affect app views while source historical
    totals remain distinct from planned campaign assumptions.

These are manual checks, not a complete automated QA suite.

### AI reliability

The server-side analyst uses the Google GenAI SDK (`@google/genai`) with
Gemini and a server-side `GEMINI_API_KEY`. The key is not exposed in
client code. During final testing, Gemini returned intermittent HTTP 503
high-demand errors. The app catches provider failures and uses a
rule-based, data-grounded fallback. AI-backed responses were
demonstrated when the provider was available, but continuous provider
availability is not guaranteed; the fallback remains available.

### Persistence and limitations

-   Campaign/task persistence uses browser `localStorage`. Refresh
    persistence was tested; cross-device/team synchronization through a
    shared database is not implemented.
-   Historical records are synthetic; campaign attribution is
    observational, not causal.
-   The workbook does not provide individual creative performance,
    audience demographics, unique cross-platform reach, causal lift or
    approved historical budgets by campaign.
-   Reported daily reach is not globally unique.
-   Historical campaign attendee/registration ratios are not
    cohort-matched show rates.
-   Venue capacity, next-edition targets, budget caps, contribution
    estimates and decision thresholds are planning assumptions.
-   Gemini 503 errors can temporarily trigger fallback responses.
-   Venue availability, permits, safety, date conflicts, travel times
    and actual campus-partner interest require validation.

## 9. Setup and technology

### Tools

-   Lovable --- initial app generation and hosted project workflow.
-   React + TypeScript, TanStack Start/Router, Tailwind CSS and
    shadcn/ui.
-   Recharts --- dashboard visualizations.
-   Browser `localStorage` --- current campaign/task persistence.
-   Google GenAI SDK (`@google/genai`) --- server-side Gemini
    integration.
-   Vercel --- production hosting and environment variables.
-   GitHub --- source control and deployment trigger.
-   VS Code + Node.js/npm --- local development and build verification.
-   ChatGPT --- assignment decomposition, source-data analysis,
    calculations, implementation guidance and documentation.

### Local setup

1.  Clone `https://github.com/codesketch11/campusfest-growth-hub`.
2.  Run `npm install`.
3.  Add `GEMINI_API_KEY` to a local `.env` file; never commit the key.
4.  Run `npm run dev`.
5.  Verify with `npm run build`.
6.  For Vercel, configure `GEMINI_API_KEY` in Project → Settings →
    Environment Variables for the relevant environment, then redeploy.

The original workbook is retained at
`public/datasets/attendee-dataset.xlsx`; normalized dashboard data is at
`public/datasets/dashboard-data.json`.

## 10. External research references

1.  Government of NCT of Delhi, Planning Department, *Economic Survey of
    Delhi 2023--24*, Statements 15.14 and 15.15:
    https://delhiplanning.delhi.gov.in/sites/default/files/Planning/economic_survey_of_delhi_2023-24_english.pdf
2.  Delhi Metro Rail Corporation, *Introduction*:
    https://delhimetrorail.com/pages/en/corporate/introduction
3.  RISA Labs Growth APM Assignment PDF and supplied Attendee
    Dataset.xlsx (user-provided sources).

## 11. Suggested demo walkthrough

1.  Open Overview; explain 3,625 identified → 2,800 registrations →
    1,925 registered first-touch attributed attendees, plus 125
    unregistered/unattributed visitors = 2,050 unique verified visitors.
2.  Open Campaigns; compare Student Referrals / College Partnerships
    with Paid Social / Creator Partners. Explain attribution is not
    causal and historical descriptive ratios are not cohort show rates.
3.  Open AI Growth Analyst; ask: "Compare Creator Partners and College
    Partnerships. Show spend, registrations, attributed attendees and
    cost per attributed attendee. What should we investigate first?"
4.  Ask: "Which specific video creative performed worst?" Show the
    honest missing-data response.
5.  Ask AI to propose a task; confirm it; show the created task in Task
    Manager.
6.  Edit a planned campaign or task and refresh to demonstrate
    persistence.

------------------------------------------------------------------------

**Submission reminder:** Submit the three-slide PDF, live product URL
and this README. Keep the PPTX as the editable source.
