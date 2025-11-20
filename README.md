# Human Interest 401(k) Contribution Tool

This take-home delivers a small full-stack app that lets a participant review and update their 401(k) contribution strategy. The experience focuses on clarity and quick feedback, highlighting how a change today influences both year-to-date savings and future retirement balances.

## Project structure

```
/Users/susiexu/Human Interest
├── backend   # Express + TypeScript API
└── frontend  # Vite + React single-page app
```

## Prerequisites

- Node.js 18+
- npm 9+ (comes with Node)

## Running the app locally

### 1. Backend API

```bash
cd "/Users/susiexu/Human Interest/backend"
npm install
npm run dev
```

The API starts on `http://localhost:4000`. It exposes:

- `GET /api/contribution` – returns the persisted contribution, mock salary data, limits, and projected retirement balance.
- `POST /api/contribution` – validates and stores the user's latest selection.
- `GET /health` – lightweight readiness probe.

Configuration lives in `data/state.json`; updates persist to this file to mimic database storage.

### 2. Frontend

```bash
cd "/Users/susiexu/Human Interest/frontend"
cp .env.example .env # optional (defaults match backend port)
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies API calls directly to `http://localhost:4000`.

### Production-style build checks

- `npm run build` in `backend` transpiles TypeScript.
- `npm run build` in `frontend` type-checks and bundles the SPA.

## Feature overview

- **Contribution mode toggle** – users seamlessly switch between percentage-of-pay and fixed-dollar-per-check contributions, with sensible value conversions.
- **Intuitive controls** – paired slider + numeric input makes coarse and precise adjustments easy; inputs clamp to plan limits surfaced by the API.
- **Real-time projections** – as the slider moves, the UI recalculates annual contributions and projected retirement balance (using the same assumptions as the backend) and highlights the delta versus the stored selection.
- **Plan snapshot** – mock salary, YTD contributions, pay frequency, and last-update metadata ground the experience.
- **Persistence** – saving sends the selection to the backend, which stores it (and timestamps the change) in `data/state.json`; the frontend reloads from the response so both layers stay consistent.

## Mock assumptions

- Salary: $125,000; 26 pay periods per year
- Starting age: 30; retirement age: 65
- Investment growth: 5% annually, compounded yearly
- YTD contributions start at $12,500 (hard-coded)

These values can be adjusted in `backend/data/state.json` to explore other personas.

## Future enhancements

- Authentication & multi-user storage (e.g., SQLite or Postgres) instead of the file-based stub.
- Employer match modeling and guardrails for IRS contribution caps.
- More nuanced projections (inflation, catch-up contributions, Roth vs Traditional).
- Inline education modules/tooltips explaining terminology.
- Visual history of prior contribution changes or confidence checks before submission.

## Testing notes

For brevity this prototype relies on TypeScript for correctness and manual testing. Given more time I'd add:

- Request/response contract tests for the Express layer.
- React Testing Library coverage for the slider + projection interactions.
- Playwright smoke tests to ensure the happy path works end-to-end.

## Screenshots / demo

Run both services locally and visit `http://localhost:5173` to interact with the UI.
