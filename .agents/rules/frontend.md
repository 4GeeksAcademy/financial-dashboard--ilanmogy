---
name: frontend
applyTo: "frontend/**"
---

# Frontend Contribution Rules

**Scope:** Files under `frontend/**`, including the React app, Vite configuration, dashboard components, utilities, and frontend tests.

**Rationale:** The app currently fetches backend data through Vite's `/api` proxy, then computes and charts financial values in frontend utilities. These rules keep that data flow, display period, and test coverage aligned.

## Architecture

- **Rule:** Keep API requests on the existing `/api` route and keep financial types and calculations in their current shared modules.
	**Evidence:** `frontend/src/App.tsx` calls `/api/metrics`; `frontend/src/lib/financial-types.ts` defines the movement and KPI types; `frontend/src/lib/financial-utils.ts` computes KPI and monthly values.
- **Rule:** Preserve explicit loading and empty-data states in dashboard charts.
	**Evidence:** Components in `frontend/src/components/dashboard/` accept loading props and render skeleton or empty states.
- **Rule:** Do not activate a second mock-data source without intentionally changing the API-backed data flow.
	**Evidence:** `frontend/src/App.tsx` fetches the backend API, while `frontend/src/lib/mock-data.ts` is not imported by the current frontend source.

## Data Integrity

- **Rule:** Keep the displayed reporting period consistent with the data; derive it from returned dates or make the dataset period fixed.
	**Evidence:** `frontend/src/App.tsx` passes the fixed label `2024 - Full Year`; `backend/app/routes.py` uses `date.today()` when generating movement dates.

## Testing

- **Rule:** Update the focused utility tests when changing calculations or formatters, and run the relevant frontend test, build, or lint script.
	**Evidence:** `frontend/src/lib/financial-utils.test.ts` tests KPI, monthly aggregation, and formatting; `frontend/package.json` defines `test`, `build`, and `lint` scripts.

## DX

- **Rule:** Use the relative `/api` path for local development; set `VITE_API_BASE_URL` only when intentionally targeting another backend.
	**Evidence:** `frontend/vite.config.ts` proxies `/api` to `http://backend:8000`; `frontend/src/App.tsx` supports the `VITE_API_BASE_URL` override.
