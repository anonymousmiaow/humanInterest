# Human Interest 401(k) Contribution Tool

This take-home delivers a small full-stack app that lets a participant review and update their 401(k) contribution strategy. The experience focuses on clarity and quick feedback, highlighting how a change today influences both year-to-date savings and future retirement balances.

## Project structure

```
/Users/susiexu/Human Interest
├── backend   # Express + TypeScript API
└── frontend  # Vite + React single-page app
```

## Quick start

1. **Install prerequisites**
   - [Node.js 18+](https://nodejs.org/en/download) (includes npm 9+)
   - macOS/Linux/WSL users: no additional tooling required.

2. **Download the project**
   - Option A: `git clone https://github.com/anonymousmiaow/humanInterest "Human Interest"`
   - Option B: download the ZIP from your email/ATS portal, unzip to `/Users/<you>/Human Interest`.

3. **Install dependencies**
   - Backend:  
     ```bash
     cd "/Users/<you>/Human Interest/backend"
     npm install
     ```
   - Frontend:  
     ```bash
     cd "/Users/<you>/Human Interest/frontend"
     npm install
     ```

4. **Configure environment variables (optional)**
   - `cd "/Users/<you>/Human Interest/frontend"`
   - `cp .env.example .env`
   - Update `VITE_API_BASE_URL` if your backend runs on a non-default port.

5. **Run both services**
   - **Backend API**
     ```bash
     cd "/Users/<you>/Human Interest/backend"
     npm run dev
     ```
     - Starts on `http://localhost:4000`
     - Endpoints:
       - `GET /api/contribution`
       - `POST /api/contribution`
       - `GET /health`
     - Data persists to `backend/data/state.json` (acts like a mini database).

   - **Frontend app**
     ```bash
     cd "/Users/<you>/Human Interest/frontend"
     npm run dev
     ```
     - Visit `http://localhost:5173` in your browser.
     - The Vite dev server proxies API calls directly to `http://localhost:4000`.

6. **Shut down**
   - Press `Ctrl+C` in each terminal when finished.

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
