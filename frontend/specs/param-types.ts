import type { OperationType } from "./api-types";

/** Optional inclusive date boundaries used to filter API results. */
export interface DateRangeFilter {
  /** Earliest date to include. Optional. Format: YYYY-MM-DD. */
  start_date?: string;
  /** Latest date to include. Optional. Format: YYYY-MM-DD. */
  end_date?: string;
}

/** Query parameters for anomaly alerts. */
export interface AlertsParams extends DateRangeFilter {
  /** Minimum outcome-increase ratio that qualifies as an anomaly. Valid range: 0.01 to 1.0. Default: 0.3. */
  threshold: number;
}

/** Query parameters for ranked top-category results. */
export interface TopCategoriesParams extends DateRangeFilter {
  /** Operation type to aggregate and rank. Valid values: income or outcome. */
  operation_type: OperationType;
  /** Maximum number of categories to return. Valid range: 1 to 20. */
  limit: number;
}
