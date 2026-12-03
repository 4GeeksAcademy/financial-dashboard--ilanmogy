# Project Memory Bank

## Overview

This repository is a financial metrics dashboard context project with a React + TypeScript frontend and a FastAPI backend (`README.md`). The dashboard presents aggregate income, outcome, profit, and profit margin metrics from financial movements. Current data is generated in the backend rather than loaded from a persistent financial data source (`backend/app/routes.py`).

### Runtime flow

- Browser entry: `frontend/index.html` mounts `frontend/src/main.tsx`, which renders `frontend/src/App.tsx`.
- The frontend requests `/api/metrics`; Vite proxies `/api` to the Compose `backend` service (`frontend/src/App.tsx`, `frontend/vite.config.ts`, `docker-compose.yml`).
- FastAPI starts at `app.main:app`, registers the router from `app.routes`, and exposes interactive docs at `/docs` (`backend/Dockerfile`, `backend/app/main.py`).

## Technology Stack

- **Frontend:** TypeScript, React 19, Vite 8, Tailwind CSS 4, Recharts 3, and Lucide icons. Utility tests run with Vitest; ESLint and TypeScript are configured (`frontend/package.json`, `frontend/vite.config.ts`).
- **Backend:** Python 3.13, FastAPI, Pydantic response models, and Uvicorn. Tests use pytest, FastAPI's TestClient, and httpx (`backend/Dockerfile`, `backend/app/routes.py`, `backend/requirements.txt`).
- **Infrastructure and local tooling:** Docker Compose runs separate frontend and backend containers. The frontend image uses Node 24 Alpine; the backend image uses Python 3.13 slim. Development exposes frontend port 5173, backend port 8000, and debugpy port 5678 (`docker-compose.yml`, `frontend/Dockerfile`, `backend/Dockerfile`).

## Current Status

### Implemented

- The frontend fetches movements and computes KPI totals and monthly aggregates in `frontend/src/lib/financial-utils.ts`; it renders four KPI cards and two charts (`frontend/src/App.tsx`, `frontend/src/components/dashboard/`).
- The API provides health, raw movement, facet, grouped summary, top-category, comparison, alert, B2B, and B2C endpoints (`backend/app/routes.py`).
- The backend creates 360 seeded synthetic movements per generated dataset. The seed fixes random choices, while movement years are chosen using the current date (`backend/app/routes.py`).
- Backend route tests and frontend calculation/formatting tests are present (`backend/tests/test_routes.py`, `frontend/src/lib/financial-utils.test.ts`).

### Known gaps and risks

- **Reporting period mismatch:** the UI labels the period `2024 - Full Year`, while generated data dates depend on `date.today()` (`frontend/src/App.tsx`, `backend/app/routes.py`).
- **API surface difference:** the frontend currently calls only `/api/metrics`; backend routes also define summary, comparison, facets, alerts, and category endpoints. This describes the current implementation, not a requirement to add those features to the UI (`frontend/src/App.tsx`, `backend/app/routes.py`).
- **Synthetic data:** the metrics handlers generate movements with `generate_mock_movements(seed=42)`; the route code does not load financial records from a persistent source (`backend/app/routes.py`).
- **README setup reference is stale:** both README files instruct users to copy `frontend/.env.example`, but that file is absent (`README.md`, `README.es.md`).
- **Runtime configuration:** CORS allows all origins and the backend container starts debugpy with Uvicorn reload. The README documents local Compose startup; deployment requirements are not specified (`backend/app/main.py`, `backend/Dockerfile`, `README.md`).
- **Verification status:** tests and Docker startup were not run while preparing this memory bank. Existing test files are present, but passing status is not confirmed.

## Product Direction

The reviewed README files do not document an approved product roadmap. Their recommended steps cover project setup and agent documentation, not dashboard feature priorities (`README.md`, `README.es.md`). Treat the items above as implementation observations, not commitments or an ordered plan. Confirm product direction with the project owner before turning unused endpoints, the synthetic data source, or runtime settings into feature work.
