# Frontend API Feature Specification

This document maps the three dashboard features to the live endpoints verified in FastAPI `/docs` and the contracts in `api-types.ts` and `param-types.ts`.

## Shared parameter types

```ts
interface DateRangeFilter {
  start_date?: string;
  end_date?: string;
}
```

- `start_date`: optional inclusive lower date in `YYYY-MM-DD` format.
- `end_date`: optional inclusive upper date in `YYYY-MM-DD` format.
- Omit both parameters to show all available data.
- The UI must not send a reversed range (`start_date > end_date`).

## Feature 1: Date Range Filter

### Endpoints

```http
GET /api/metrics/facets
GET /api/metrics
```

`/api/metrics/facets` has no query parameters. It provides the available date range and filter options.

`/api/metrics` accepts:

| Parameter | Type | Required | Valid values / format |
|---|---|---|---|
| `start_date` | `string` | No | `YYYY-MM-DD`; no earlier/later restriction is imposed by the API, but the UI uses facets bounds |
| `end_date` | `string` | No | `YYYY-MM-DD`; no earlier/later restriction is imposed by the API, but the UI uses facets bounds |
| `category` | enum | No | `suppliers`, `sales`, `operational`, `administrative`, `others` |
| `operation_type` | enum | No | `income`, `outcome` |

### TypeScript contracts

```ts
interface FacetsResponse {
  operation_types: OperationType[];
  business_types: BusinessType[];
  categories: Category[];
  min_date: string;
  max_date: string;
}

interface FinancialMovement {
  create_date: string;
  amount: number;
  operation_type: OperationType;
  category: Category;
  business_type: BusinessType;
}
```

Use `FacetsResponse` for the available-range label. Use `DateRangeFilter` for form state. Filtered `/api/metrics` responses are `FinancialMovement[]`.

### Edge cases

- Both dates empty: send no date parameters, show `All available data`, and display the full dataset.
- Start date or end date only: send only the supplied bound and still fetch valid data; show the active one-sided range in the period label.
- Start date after end date: do not issue a request; keep the existing content unchanged and show an inline `Start date must be on or before end date` message.
- Outside-facet dates: constrain native inputs and prevent submission outside `min_date`–`max_date`.

## Feature 2: Anomaly Alerts Table

### Endpoint

```http
GET /api/metrics/alerts
```

| Parameter | Type | Required | Valid values / format |
|---|---|---|---|
| `threshold` | `number` | No | UI range `0.01–1.0`; default `0.3` |
| `group_by` | enum | No | `day`, `week`, `month`; UI uses `month` |
| `start_date` | `string` | No | `YYYY-MM-DD` |
| `end_date` | `string` | No | `YYYY-MM-DD` |
| `business_type` | enum | No | `B2B`, `B2C` |

Example:

```http
GET /api/metrics/alerts?threshold=0.3&group_by=month&start_date=2026-01-01&end_date=2026-11-30
```

### TypeScript contracts

```ts
interface AlertsParams extends DateRangeFilter {
  threshold: number;
}

interface AlertEntry {
  period: string;
  outcome_total: number;
  baseline_average: number;
  increase_ratio: number;
}

type AlertsResponse = AlertEntry[];
```

`period` is a period label such as `2026-03` for monthly grouping. `outcome_total` and `baseline_average` are currency amounts. `increase_ratio` is the increase expressed as a decimal ratio; for display, convert it to a percentage.

### Edge cases

- Empty response: keep the table visible and show `No anomalies detected`.
- Threshold outside `0.01–1.0`: clamp or reject the input in the UI; do not send an invalid request.
- Fewer than three prior periods: no rolling baseline is available, so do not show an anomaly for that period.
- Fetch failure: keep the table structure and show an inline error instead of silently displaying an empty state.

## Feature 3: B2B vs B2C Comparison

### Endpoints

```http
GET /api/metrics/facets
GET /api/metrics/categories/top
```

`/api/metrics/facets` supplies `min_date`, `max_date`, categories, operation types, and business types.

`/api/metrics/categories/top` accepts:

| Parameter | Type | Required | Valid values / format |
|---|---|---|---|
| `operation_type` | enum | No | `income` or `outcome`; UI uses `income` |
| `limit` | integer | No | `1–20`; UI uses `5` |
| `start_date` | `string` | No | `YYYY-MM-DD` |
| `end_date` | `string` | No | `YYYY-MM-DD` |
| `business_type` | enum | No | `B2B`, `B2C` |

Fetch the endpoint twice:

```http
GET /api/metrics/categories/top?operation_type=income&limit=5&business_type=B2B
GET /api/metrics/categories/top?operation_type=income&limit=5&business_type=B2C
```

Append the active `start_date` and `end_date` to both requests when selected.

### TypeScript contracts

```ts
interface TopCategoriesParams extends DateRangeFilter {
  operation_type: OperationType;
  limit: number;
}

interface CategoryEntry {
  category: Category;
  operation_type: OperationType;
  total_amount: number;
}

type TopCategoriesResponse = CategoryEntry[];

interface BusinessIncomeChartEntry {
  businessType: BusinessType;
  totalIncome: number;
}
```

### Edge cases

- One business line has no categories: show `No income categories available` in that table and render `0` for its chart total.
- Both lists are empty: keep both table cards and the chart card visible; show `No income data available` in the chart.
- Date range excludes all movements: display empty states in each table and chart, not stale data from the previous filter.
- Fetch failure for one business line: show an inline error only in that table, and keep the other table and chart based on successful data.

## Shared UI rules

- The live facets endpoint is the source of `min_date`, `max_date`, and available enum values.
- All date parameters use `YYYY-MM-DD`; optional values are omitted rather than sent as empty strings.
- Loading states use existing card and skeleton conventions, and empty states remain visible rather than removing containers.
- API fields remain snake_case at fetch boundaries. Components may map them to camelCase view props internally.
- The comparison page uses top-category totals for the required B2B/B2C income chart. The existing `/api/metrics/comparison` endpoint is not used because it returns net-value period data rather than the requested income chart data.
