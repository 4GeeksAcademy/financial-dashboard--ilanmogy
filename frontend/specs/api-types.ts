/** Financial operation category. Valid values: income or outcome. */
export type OperationType = "income" | "outcome";

/** Income or expense category returned by the financial API. */
export type Category =
  | "suppliers"
  | "sales"
  | "operational"
  | "administrative"
  | "others";

/** Business line used to group financial movements. */
export type BusinessType = "B2B" | "B2C";

/** Available filters and date boundaries for the financial dataset. */
export interface FacetsResponse {
  /** Operation types available for filtering. Valid values: income or outcome. */
  operation_types: OperationType[];
  /** Business lines available for filtering. Valid values: B2B or B2C. */
  business_types: BusinessType[];
  /** Categories available for filtering. */
  categories: Category[];
  /** Earliest movement date in the dataset. Format: YYYY-MM-DD. */
  min_date: string;
  /** Latest movement date in the dataset. Format: YYYY-MM-DD. */
  max_date: string;
}

/** One spending anomaly detected for a reporting period. */
export interface AlertEntry {
  /** Reporting period containing the anomaly. Format depends on aggregation, such as YYYY-MM for monthly periods. */
  period: string;
  /** Total recorded outcome spending for the period. Unit: API currency amount. */
  outcome_total: number;
  /** Average outcome spending for the preceding three periods. Unit: API currency amount. */
  baseline_average: number;
  /** Percentage increase over the baseline, expressed as a ratio. Valid range: 0.0 to 1.0 for the configured feature threshold comparison. */
  increase_ratio: number;
}

/** Collection of anomaly entries returned by the alerts endpoint. An empty array means no anomalies were detected. */
export type AlertsResponse = AlertEntry[];

/** One top-category result for an operation type. */
export interface CategoryEntry {
  /** Category whose income or outcome is totaled. */
  category: Category;
  /** Operation type represented by the result. Valid values: income or outcome. */
  operation_type: OperationType;
  /** Sum of movement amounts for this category. Unit: API currency amount. */
  total_amount: number;
}

/** Ranked category entries returned by the top-categories endpoint, limited to the requested result count. */
export type TopCategoriesResponse = CategoryEntry[];
