# Verification

- Date: 2026-12-03
- Scope: Read-only review of the dashboard structure, service wiring, and application entry points.
- Reviewed: `docker-compose.yml`, frontend Vite/React entry points, FastAPI app/router, and existing backend/frontend tests.
- Findings: Frontend currently consumes `GET /api/metrics`; the backend generates seeded sample data. The displayed `2024 - Full Year` label does not reflect the backend's date range.
- Tests: Not run; this was a source review. No application code was changed.

## Feature Endpoint Trail

- Date: 2026-12-19
- Scope: Live verification of `/docs`, `/openapi.json`, and the three proposed dashboard feature flows.
- Backend: FastAPI running at `http://localhost:8000`; Swagger UI verified at `http://localhost:8000/docs`.
- Facets: `GET /api/metrics/facets` returned `min_date: 2025-12-02`, `max_date: 2026-11-27`, categories, operation types, and business types.
- Date filter: `GET /api/metrics?start_date=2026-01-01&end_date=2026-03-31` returned movement objects with `create_date`, `amount`, `operation_type`, `category`, and `business_type` fields.
- Anomaly alerts: `GET /api/metrics/alerts?threshold=0.3&group_by=month` returned objects with `period`, `outcome_total`, `baseline_average`, and `increase_ratio` fields.
- B2B categories: `GET /api/metrics/categories/top?operation_type=income&limit=5&business_type=B2B` returned `category`, `operation_type`, and `total_amount` fields.
- B2C categories: The equivalent `business_type=B2C` request returned the same response shape.
- Comparison endpoint: `GET /api/metrics/comparison?start_date=2026-01-01&end_date=2026-03-31` returned `current_period`, `previous_period`, `delta_abs`, and `delta_pct`; this measures net value, not the required B2B/B2C income chart.
- Contract gaps: The live alert endpoint currently validates only `threshold >= 0`, while the UI requirement is `0.01–1.0`; its backend calculation also needs to use only the preceding three periods instead of every prior period.
