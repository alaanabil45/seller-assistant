/** Types for GET /sales/products/{stock_code}/forecast, taken from services/forecasting.py */

export interface ForecastEvaluation {
  model: string;
  MAE: number;
  RMSE: number;
  /** Weighted absolute percentage error, in percent. Lower is better. */
  WAPE: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface FutureForecastPoint {
  date: string;
  predicted_quantity: number;
}

export interface InventoryRecommendation {
  current_stock: number;
  lead_time_days: number;
  average_daily_demand: number;
  lead_time_demand: number;
  safety_stock: number;
  reorder_point: number;
  should_reorder: boolean;
  recommended_order_quantity: number;
  /** null when forecast demand is zero */
  days_of_stock: number | null;
}

export interface ProductForecast {
  stock_code: string;
  model: string;
  total_calendar_days: number;
  training_rows: number;
  testing_rows: number;
  test_start_date: string;
  test_end_date: string;
  evaluation: ForecastEvaluation;
  moving_average_evaluation: ForecastEvaluation;
  random_forest_evaluation: ForecastEvaluation;
  feature_importance: FeatureImportance[];
  future_forecast: FutureForecastPoint[];
  inventory_recommendation: InventoryRecommendation;
}