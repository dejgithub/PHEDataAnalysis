# PHE Data Analysis System

Web-based **Population Health & Environment (PHE) CBO Capacity Assessment (OCAT)** platform that
replaces the Excel workbook `PFM_Data_Analysis_sheet_Updated_New1.xlsx` with automatic,
server-side calculations. Upload a KoboToolbox Excel export and every score, summary, chart and
report regenerates instantly — no formulas to copy down.

**Stack:** Next.js 14 · Express · PostgreSQL + Prisma · Tailwind CSS · Chart.js · SheetJS · JWT

---

## What it does (Excel → Web mapping)

| Excel sheet | In the web app |
|---|---|
| `PHEData` / `PHEDataE` | `phe_data` table — raw Kobo export stored as-is (~95 fields) |
| `ActiveData` / `ActiveDataE` | Calculation engine: answer → 0/1/2 points (`A→0, B→1, C→2`) |
| `OCATScore` / `OCATScoreE` | 5 category scores (/20), total (/100), average (/20), rank |
| `Summary` / `SummaryE` | Per-question N / SUM / AVERAGE grouped by category |
| `Chart` / `ChartsE` | Category aggregate + ascending priority rank (lowest = Priority 1) |
| `Interface` | Login page + KoboToolbox integration hooks |

The engine runs automatically after **every insert, edit, delete and import**, so results always
match recalculating the whole workbook.

### Scoring rules (reverse-engineered from the workbook)

- Each of the 50 questions is scored by the first letter of the chosen option:
  `A = 0`, `B = 1`, `C = 2`, anything else `0`.
- Categories (10 questions each, max 20 points):
  1. Governance/Administration (Q1–10)
  2. Finance & asset management (Q11–20)
  3. Forest management cooperative business (Q21–30)
  4. Forest management (Q31–40)
  5. Women's empowerment (Q41–50)
- Total = sum of categories (max 100). Average OCAT = mean of the five category scores (max 20).
- Rank = descending competition rank on the average (Excel `RANK`). Priority = ascending rank on
  category averages (lowest average = priority 1).

> ⚠️ **Workbook quirk, verified against the shipped file:** both `ActiveData` sheets are shifted one
> column relative to their headers, so in the original file "Governance" actually aggregates
> GPS-precision + Q1–Q9, … and Q50 never influences any score; answers with leading spaces also
> score 0 because of Excel's `LEFT()`. The default engine implements the **intended** logic (each
> category scores its own ten questions, answers trimmed). Set `STRICT_EXCEL_MODE=true` to
> reproduce the workbook byte-for-byte instead — see `backend/test/engine.test.js`, which proves
> strict mode matches the workbook's cached values (43 total / 8.6 average).

---

## Quick start (local)

Prerequisites: Node 18+, PostgreSQL 14+.

```bash
# 1. Database
createdb phe_analysis   # or use pgAdmin

# 2. Backend
cd backend
cp .env.example .env                 # set DATABASE_URL + JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run seed                         # demo users
npm run dev                          # http://localhost:4000

# 3. Frontend
cd ../frontend
cp .env.local.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev                          # http://localhost:3000
```

Login: `admin@phe-ec.org` / `Admin@123` (also `manager@phe-ec.org`/`Manager@123`,
`viewer@phe-ec.org`/`Viewer@123`). Then open **Data Upload** and drop in your
`PFM_Data_Analysis_sheet_Updated_New1.xlsx`.

## Quick start (Docker)

```bash
docker compose up -d     # db + api + web
```

## Deploy to Render

This repo ships a [Render Blueprint](https://render.com/docs/blueprint-spec) (`render.yaml`):

1. Push this repository to GitHub.
2. Render dashboard → **New → Blueprint** → pick the repo.
3. Render provisions `phe-db` (PostgreSQL), `phe-api`, `phe-web`.
4. After the first deploy set `NEXT_PUBLIC_API_URL` on `phe-web` to the API URL
   (e.g. `https://phe-api.onrender.com`) and tighten `CORS_ORIGIN` on `phe-api`.
5. Migrations + seed run automatically during the API build.

Free plans work but sleep after inactivity; use paid plans for production.

---

## API overview

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/login` | – | JWT login |
| GET | `/api/dashboard` | any | KPIs + all chart datasets |
| GET | `/api/summary?lang=om` | any | Per-question & per-category summary |
| GET | `/api/ocat` | any | OCAT table with ranks/priorities |
| POST | `/api/upload/preview` | manager | Parse + validate xlsx, no import |
| POST | `/api/upload/confirm` | manager | Import raw data + auto recalculation |
| GET | `/api/phe` | any | Paginated/filterable/sortable table |
| PUT/DELETE | `/api/phe/:id` | manager | Edit/delete record (auto recalc) |
| POST | `/api/calculate` | manager | Force full recalculation |
| GET | `/api/reports/excel` \| `/pdf` \| `/print` | any | Exports honour current filters |
| CRUD | `/api/users`, `/api/audit` | admin | User management, audit trail |

Filters accepted everywhere: `region, zone, woreda, kebele, cboName, dateFrom, dateTo, search`.

## Project structure

```
PHE-System/
├── backend/
│   ├── prisma/            schema.prisma, migrations, seed
│   ├── src/
│   │   ├── calculations/  ← the Excel formula engine (pure functions)
│   │   ├── controllers/   routes → services glue
│   │   ├── services/      excel parsing, persistence, exports, kobo
│   │   ├── middleware/    JWT auth, RBAC, audit log, errors
│   │   └── config/
│   └── test/engine.test.js   verifies engine == workbook values
├── frontend/
│   ├── app/               dashboard, upload, data, ocat, summary, reports, admin
│   ├── charts/            Chart.js wrappers + registry
│   ├── components/        layout, ui, dashboard, upload, data
│   ├── context/           auth, language (EN/Afaan Oromo), theme, filters
│   └── lib/               api client, i18n dictionary
├── docker-compose.yml
└── render.yaml
```

## Roles

- **Admin** — everything incl. user management & audit logs.
- **Data Manager** — upload/import, create/edit/delete records, exports.
- **Viewer** — read-only dashboards, tables and reports.

## Bilingual UI

English ⇄ Afaan Oromo switcher in the top bar — instant, no refresh; question text, summaries and
exports follow the selected language.
