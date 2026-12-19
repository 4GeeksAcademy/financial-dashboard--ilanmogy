# Frontend Component Specifications

These component contracts align with `api-types.ts` and `param-types.ts`. All API requests use the existing `/api` base path, and components keep existing loading, error, and dark-dashboard patterns.

## Feature 1: Date Range Filter

### `DateRangeFilterControls`

Props:

```ts
interface DateRangeFilterControlsProps {
  value: DateRangeFilter;
  facets: FacetsResponse | null;
  loading?: boolean;
  onChange: (value: DateRangeFilter) => void;
}
```

- `value` is the selected inclusive date range; both properties may be omitted or empty.
- `facets` supplies `min_date` and `max_date` for the available-range label and input constraints.
- `loading` disables the controls while facets are loading.
- `onChange` emits the complete range after a valid control change.

Behavior:

- Render native `type="date"` inputs with labels `Start date` and `End date`.
- When `facets` is available, set `min` to `min_date` and `max` to `max_date`.
- Display `Available range: {min_date} to {max_date}` beside or below the inputs.
- Allow either or both dates to be empty. Empty values mean no corresponding API bound.
- Prevent `start_date` later than `end_date`; emit only valid ranges and display the existing range error state inline.
- Query `/api/metrics` with `start_date` and `end_date` only when non-empty.
- Update KPIs and both existing charts from the filtered movement array.
- Derive the dashboard period label from the active range, for example `2026-01-01 to 2026-03-31`; show `All available data` when both values are empty.

Ambiguity resolution:

- Filtering starts after each date change rather than waiting for an Apply button.
- Date changes affect all data currently on the home dashboard, including KPIs and charts.
- Invalid or reversed ranges show an inline error and do not send a request.

### Integration

The home page owns `DateRangeFilter` state and passes it to KPI/chart data fetching and to the anomaly table. This keeps the dashboard sections synchronized.

## Feature 2: Anomaly Alerts Table

### `AnomalyAlertsTable`

Props:

```ts
interface AnomalyAlertsTableProps {
  data: AlertsResponse;
  loading?: boolean;
  error?: string | null;
  threshold: number;
  onThresholdChange: (threshold: number) => void;
}
```

- `data` is the array from `GET /api/metrics/alerts`.
- `loading` controls a table skeleton or loading row.
- `error` stores a fetch failure message.
- `threshold` is the active ratio in the inclusive range `0.01` to `1.0`.
- `onThresholdChange` receives a clamped numeric threshold.

Behavior:

- Render below the existing chart grid.
- Use a numeric input with `min="0.01"`, `max="1.0"`, `step="0.01"`, default `0.3`, and an accessible `Spike threshold` label.
- Clamp typed values to `0.01–1.0` and send a request for each valid threshold change.
- Call `/api/metrics/alerts` with `threshold`, `group_by=month`, and the active date range from Feature 1.
- Table columns: `Period`, `Recorded outcome`, `Previous 3-period average`, `Increase`.
- Format `recorded outcome` and `baseline_average` as currency.
- Format `increase_ratio` as a percentage, for example `46.85%`.
- Highlight anomaly rows using the existing destructive or outcome color convention.
- Render an explicit `No anomalies detected` state when `data.length === 0`.
- Preserve the table and empty state during loading with a skeleton or loading row.

Ambiguity resolution:

- Monthly grouping is used because the existing alert endpoint supports `group_by=month` and the dashboard charts are monthly.
- The alert list is not paginated; no PM pagination requirement was provided.
- Threshold changes apply immediately; there is no Apply button.
- Alerts use the same active date range; if no dates are selected, no date parameters are sent.

## Feature 3: B2B vs B2C Comparison

### `ComparisonPage`

Props:

```ts
interface ComparisonPageProps {
  initialRange?: DateRangeFilter;
}
```

- `initialRange` accepts the shared date range when navigating from the home dashboard.
- The page owns its resolved date range state unless state is lifted by the application router.

Behavior:

- Render on `/comparison` and expose a navigation link on the existing dashboard header.
- Fetch `/api/metrics/facets` once for available dates and reference categories.
- Reuse `DateRangeFilterControls` for start/end date selection.
- Fetch both top-category lists from:
  `/api/metrics/categories/top?operation_type=income&limit=5&business_type=B2B`
  `/api/metrics/categories/top?operation_type=income&limit=5&business_type=B2C`
- Append `start_date` and `end_date` only when selected.
- Keep an independent loading state for each business table and a separate page-level fetch error.

### `BusinessCategoryTable`

Props:

```ts
interface BusinessCategoryTableProps {
  businessType: BusinessType;
  data: TopCategoriesResponse;
  loading?: boolean;
  error?: string | null;
}
```

- `businessType` is exactly `B2B` or `B2C`.
- `data` is the ranked income category array for that business line.
- `loading` displays a card-level skeleton.
- `error` displays an inline fetch error for that business table.

Behavior:

- Render as a card section on the left or right of a two-column layout.
- Table columns: `Category`, `Total income`, `% of group`.
- Calculate `% of group` as `category.total_amount / sum(data.total_amount) * 100`.
- Round displayed percentages to one decimal place.
- Label a missing response with `No income categories available`.
- Categories remain limited to the top 5 returned by the API.
- At widths below `xl`, stack the two cards vertically.

Ambiguity resolution:

- The percentage denominator is the sum of the top-5 category totals returned for the same business line. The brief does not require an endpoint-level group total, and this avoids adding an unspecified API field.
- `facets.categories` supplies valid category options only if a category filter is added later; the top-category endpoint itself is the source of returned category totals.
- The comparison page does not use the existing `/api/metrics/comparison` endpoint because that endpoint returns net value and does not directly provide the required total-income chart.

### `BusinessIncomeComparisonChart`

Props:

```ts
interface BusinessIncomeComparisonChartProps {
  b2bTotal: number;
  b2cTotal: number;
  loading?: boolean;
}
```

- `b2bTotal` and `b2cTotal` are sums of the respective top-category `total_amount` values.
- `loading` shows a card skeleton.

Behavior:

- Render one card below both category sections.
- Compare B2B and B2C using one bar chart or two values in a side-by-side bar chart.
- Chart data shape is local view data:

```ts
interface BusinessIncomeChartEntry {
  businessType: BusinessType;
  totalIncome: number;
}

```

- Format chart totals as currency.
- Show `No income data available` when both totals are zero.

## Shared Component Contract

- Both pages use `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `Skeleton`, and existing Recharts conventions.
- API values remain snake_case at fetch boundaries; components may map them to camelCase view props internally.
- The available date range is always sourced from `FacetsResponse.min_date` and `FacetsResponse.max_date`, never hard-coded.
- The comparison page and home dashboard share date semantics, but route navigation may pass the range as initial state only.
- Empty and loading states remain visible; they must not replace the surrounding card or table structure.
