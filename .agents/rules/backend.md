---
name: backend
applyTo: "backend/**"
---

# Backend Contribution Rules

**Scope:** Files under `backend/**`, including FastAPI routes, data generation, runtime configuration, and tests.

**Rationale:** The current API models and handlers share one module, use generated data with date-dependent behavior, and run with development-oriented CORS/debug settings. These rules protect API consistency and make those constraints visible when extending the backend.

## Architecture

- **Rule:** Keep endpoint response models explicit and update endpoint tests when changing an API contract.
	**Evidence:** `backend/app/routes.py` defines response models and route decorators; `backend/tests/test_routes.py` asserts response fields and endpoint behavior.
- **Rule:** Apply `business_type` filtering explicitly when using `filter_movements()` and test combined filters.
	**Evidence:** `filter_movements()` in `backend/app/routes.py` filters dates, categories, and operation types, while summary and category endpoints apply business type separately.

## Data Integrity

- **Rule:** Do not treat the mock generator as date-stable across years; avoid fixed-calendar-year assumptions in tests. If changing it, consider a local RNG and controllable date.
	**Evidence:** `generate_mock_movements(seed=42)` in `backend/app/routes.py` calls process-global `random.seed()` and selects movement years using `date.today()`.
- **Rule:** Preserve the current amount type unless deliberately migrating precision across the API and frontend; do not treat the mock API as a persistent ledger.
	**Evidence:** `FinancialMovement.amount` in `backend/app/routes.py` is a `float`, and the API handlers in that file build results from `generate_mock_movements()`.

## Testing

- **Rule:** Keep route behavior tests in `tests/test_routes.py` and avoid fixed-year assertions for generated dates.
	**Evidence:** `backend/tests/test_routes.py` contains route and generator tests; the generator in `backend/app/routes.py` derives years from `date.today()`.

## DX and Runtime

- **Rule:** Configure explicit CORS origins and a non-debug server command before deployment.
	**Evidence:** `backend/app/main.py` sets `allow_origins=["*"]`; `backend/Dockerfile` launches debugpy and Uvicorn with `--reload`.
