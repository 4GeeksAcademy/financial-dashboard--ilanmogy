# Repository Practices Audit

## Scope

This audit reviews concrete implementation patterns in the React/TypeScript frontend and FastAPI backend. It highlights practices worth preserving and risks that should be addressed before this dashboard is treated as production software.

## Good Practices

1. **Use typed financial data and calculations**
   - [financial-types.ts](frontend/src/lib/financial-types.ts) and [FinancialMovement](backend/app/routes.py) define the movement shape in TypeScript and Pydantic.
   - [financial-utils.ts](frontend/src/lib/financial-utils.ts) keeps KPI, monthly aggregation, and currency/percent formatting in reusable functions.
   - **Why it is good:** both layers share an explicit data contract and calculations are isolated from React rendering.

2. **Test calculations and API behavior with focused cases**
   - [financial-utils.test.ts](frontend/src/lib/financial-utils.test.ts) verifies KPI totals, zero-income behavior, cross-year monthly sorting, and formatters.
   - [test_routes.py](backend/tests/test_routes.py) covers health, date boundaries, category/operation filters, B2B/B2C records, summaries, and alerts.
   - **Why it is good:** tests assert observable behavior and include edge cases rather than only testing implementation details.

3. **Use explicit API response models**
   - [routes.py](backend/app/routes.py) defines Pydantic models such as `FinancialMovement`, `MetricsSummaryItem`, and `MetricsComparison`, and attaches them with `response_model` on route decorators.
   - `Literal` types constrain operation, category, business, and grouping values.
   - **Why it is good:** FastAPI validates and documents a predictable response shape.

4. **Provide explicit loading and error states**
   - [App.tsx](frontend/src/App.tsx) tracks `loading` and `error`, and the dashboard passes `loading` to its KPI and chart components.
   - The fetch helper rejects non-2xx responses and the UI renders a retry-free, user-readable error banner.
   - **Why it is good:** the app does not silently leave the dashboard in an unknown state.

5. **Keep local frontend/backend networking Docker-friendly**
   - [vite.config.ts](frontend/vite.config.ts) proxies `/api` to the Compose backend hostname.
   - [docker-compose.yml](docker-compose.yml) defines frontend and backend services and maps their local ports.
   - [package.json](frontend/package.json) provides separate `test`, `build`, and `lint` scripts.
   - **Why it is good:** the expected local setup is reproducible and avoids hard-coded browser API URLs.

## Bad Practices

1. **The displayed reporting year may not match generated data**
   - [App.tsx](frontend/src/App.tsx) hard-codes `DashboardHeader period="2024 - Full Year"`.
   - [_year_for_month](backend/app/routes.py) chooses movement years from `date.today()`, which can produce data from the current year and previous year.
   - **Risk:** in 2026 or later, the dashboard labels live 2025/2026 mock data as 2024.
   - **Improvement:** derive the period label from the API/facets response or use a fixed, deliberate synthetic reporting period in all layers.

2. **Mock generation mutates process-global random state**
   - [generate_mock_movements](backend/app/routes.py) calls `random.seed(seed)` when a seed is provided, while `_build_movement` uses module-level `random.random()`, `random.randint()`, and `random.choice()`.
   - [test_routes.py](backend/tests/test_routes.py) also seeds only by calling the generator.
   - **Risk:** one request or test can unintentionally change random-number behavior elsewhere in the process.
   - **Improvement:** use a local `random.Random(seed)` instance and pass it through generation helpers.

3. **CORS permits every origin with credential support**
   - [main.py](backend/app/main.py) configures `allow_origins=["*"]`, `allow_credentials=True`, and wildcard methods/headers.
   - **Risk:** overly broad cross-origin access is inappropriate for a deployed API and can become a security incident as real data or authentication is added.
   - **Improvement:** use an explicit allowlist of trusted origins and allow only required methods and headers.

4. **The backend container starts debug tooling and reload mode**
   - [Dockerfile](backend/Dockerfile) runs Uvicorn through `debugpy` with `--reload`.
   - [docker-compose.yml](docker-compose.yml) exposes the debug port `5678`.
   - **Risk:** reload mode and remote debugging increase overhead and expose an interactive debugging surface outside a development-only environment.
   - **Improvement:** use separate development and production container commands; disable reload/debugpy and protect or remove the debug port for production.

5. **Synthetic monetary values use floating-point numbers**
   - [FinancialMovement](backend/app/routes.py) declares `amount: float`, and [financial-utils.ts](frontend/src/lib/financial-utils.ts) sums those values directly.
   - **Risk:** as the dashboard becomes more realistic, binary floating-point arithmetic can accumulate rounding errors and should not represent a financial ledger.
   - **Improvement:** keep integer minor units or decimal strings in the API and use a decimal-safe library until a real currency/precision model is introduced.

6. **The README references an environment file that is absent**
   - [README.md](README.md) tells users to copy `frontend/.env.example`.
   - The repository does not currently contain `frontend/.env.example`.
   - **Risk:** users following alternate-backend setup instructions receive a file-not-found error.
   - **Improvement:** add the file with a documented default, or remove the instruction and document the supported override accurately.

7. **Error handling discards the original exception**
   - [App.tsx](frontend/src/App.tsx) catches every fetch/calculation failure and replaces it with a generic Spanish message.
   - **Risk:** the browser console and UI provide no status code or useful diagnostic for API outages or malformed payloads.
   - **Improvement:** preserve status/text diagnostics in a development log and consider structured, sanitized error details for the UI.
