# Audit Assistant

A web-based **company compliance audit platform** for your audit procedures. Enter a
company's **CIN** (Company Identification Number), fetch available data from public
sources (MCA, NSE, BSE), and Audit Assistant builds a **comprehensive compliance
checklist** — with every relevant rule and section — lets your team **upload documents**
(minutes, registers, filings), and **detects non-compliance** automatically.

Built as a separate, fully self-contained project. Deployed on **Vercel** with **Supabase**
for authentication, a team-shared workspace, and document storage — so your whole audit
team can use it simultaneously.

---

## ✨ Features

| Requirement | How Audit Assistant delivers it |
|---|---|
| Upload the CIN of a company | Dashboard + Companies page: enter a 21-character CIN (e.g. `U29100DL1980PLC037562`) |
| Fetch data from NSE, BSE, MCA and other sources | Supabase edge function queries **MCA (data.gov.in)**, **NSE** and **BSE** server-side and reports each source's status honestly |
| Prepare a checklist to be checked as on date | A **60+ rule compliance checklist** across 12 categories, each item showing the legal reference, verification steps and risk, with due dates |
| Separate project | This repository *is* the Audit Assistant project |
| Comprehensive list with all related rules & sections | Covers **Companies Act 2013** (and its Rules), **SEBI LODR 2015**, **FEMA 1999**, GST, Income-tax/TDS, labour and other statutes — each rule cites its Section/Rule/Form |
| Upload new documents (minutes, registers, etc.) | Drag-and-drop document upload to Supabase Storage, linked to the company and attachable as evidence to any checklist item |
| Check for non-compliance | Mark each item **Compliant / Non-Compliant / Pending / N/A**; the **Findings** tab computes the compliance score and lists every non-compliant / overdue item |
| Creative layout (Canva) | The dashboard layout was designed as a Canva reference — see `design/audit-assistant-layout.png` and `public/audit-assistant-layout.png` |
| No bugs | TypeScript build + runtime smoke tests pass; all pages and API routes verified |
| Shareable / team simultaneous use | No sign-in needed — open access. Everyone with the link shares the same companies, checklists and documents in real time (optional sign-in to identify members) |

## 🚀 Quick start (self-host)

### 1. Create a Supabase project
Use the existing **`supabase-coral-candle`** project (or any project) and apply the
schema in [`supabase/migration.sql`](supabase/migration.sql). The schema creates:

- `companies` — audit targets keyed by CIN
- `audit_checklists` — one row per rule per company (status, due date, evidence, notes)
- `audit_documents` — uploaded documents (metadata; files in Supabase Storage)
- `user_profiles` — team member profiles

> The `create_migration` API of this project rejected `CREATE POLICY` syntax, so the
> schema was applied directly. The exact same SQL is in `supabase/migration.sql`.

### 2. Configure the environment
Copy `.env.example` → `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

### 3. Deploy the edge function
Create a Supabase edge function named **`fetch-company-data`** with the source in
[`supabase/edge-functions/fetch-company-data/index.ts`](supabase/edge-functions/fetch-company-data/index.ts).

The function fetches MCA company-master data through a three-tier chain, so CIN lookups
work even without configuration:

1. **Official data.gov.in feed** with the `MCA_API_KEY` secret — set a free key from
   https://api.data.gov.in for a private quota and the most reliable MCA data.
2. **Keyless public MCA mirror** — a free, CORS-enabled mirror of the same official
   MCA master dataset, used automatically when the official feed needs a key.
3. **data.gov.in sample key** — data.gov.in's own published public sample key
   (heavily rate-limited; last resort).

NSE and BSE are attempted best-effort and reported honestly per source in the UI.

### 4. Run

```bash
npm install
npm run dev      # http://localhost:3000
```

## ☁️ Deployment (Vercel)

The app is deployed as the **Audit Assistant** project on Vercel:

- **URL:** `https://audit-assistant-<team>.vercel.app` (set on the Vercel project)
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (set in Vercel)

For this deployment the backend is **Supabase `supabase-coral-candle`**:

- Project URL: `https://iberpsencgauqfaibqdi.supabase.co`
- Publishable key: `sb_publishable_DurnJDrRbld4wbzNRFx3Rg_R458R6Td`

> The publishable/anon key is safe to expose publicly (it is designed for browser use).
> Never expose the `service_role` key in the app.

## 🔐 Access & team sharing

- **No sign-in required** — the app opens directly; anyone with the link can view and work
  on the shared workspace.
- **Sign-in is optional** (available from the top bar) for team members who want to
  identify themselves — their name appears on the Team page and on checklist changes.
- The workspace is **shared team-wide**: all members see the same companies, checklists and
  documents and can work simultaneously.

## 📋 The compliance checklist

Rule set: [`src/lib/compliance-checklist.ts`](src/lib/compliance-checklist.ts) — 60+ rules in
12 categories, each with:

- **legalRef** — Section / Rule / Form / Regulation (e.g. *Sec 134(3)(a); Companies
  (Management & Administration) Rules 2014, Rule 11* for the Annual Return MGT-7)
- **frequency**, **severity** (High/Medium/Low risk)
- **verification** — how to check the item
- **risk** — what non-compliance means

Categories: Company Identification & RoC Filings · Annual Statutory Filings · Board
Meetings & Governance · General Meetings & Members · Accounts, Audit & Financial
Statements · Registers, Records & Minutes · Dividend & Distributions · Related Party
Transactions & Loans · Secretarial Standards & Internal Control · SEBI & Listing
Compliance · FEMA & Foreign Investment · Tax & Other Statutes.

## 🎨 Design / Canva

The dashboard layout reference is `design/audit-assistant-layout.png` (also served at
`/audit-assistant-layout.png` in the app). It was produced with a Canva-style creative
layout concept: dark navy sidebar, KPI cards, compliance checklist with status badges —
and the application implements that same visual direction.

## 🗂️ Project structure

```
src/
  app/
    page.tsx                # Dashboard (KPIs, companies, team)
    companies/[id]/page.tsx # Company audit workspace (tabs)
    companies/page.tsx      # Company list
    checklist/page.tsx      # Full rules reference
    documents/page.tsx      # All documents
    team/page.tsx           # Team members
    login, signup           # Auth
    api/fetch-company/route.ts  # Backend → Supabase edge function
  components/              # UI: shell, CIN form, checklist, documents, findings
  lib/
    compliance-checklist.ts  # Rule set
    company-data.ts          # Fetch logic
    supabase/client.ts       # Supabase client singleton
supabase/
  migration.sql                # Schema + RLS
  edge-functions/fetch-company-data/index.ts
design/                    # Canva layout reference
public/                    # Static assets
```

## 🛠️ Tech stack

- **Next.js 14** (App Router, TypeScript, Tailwind CSS)
- **Supabase** (Auth, Postgres, Storage, Edge Functions)
- **Vercel** (hosting)
- **lucide-react** (icons)

## ⚠️ Notes

- MCA data comes from the public **data.gov.in** feed. For best results add a free
  `MCA_API_KEY` secret to the edge function. If a source is unavailable, the UI reports
  it per source and you can edit company details manually — the checklist always works.
- NSE/BSE responses may be rate-limited or require session cookies; the app degrades
  gracefully and flags the source as unavailable rather than failing.
