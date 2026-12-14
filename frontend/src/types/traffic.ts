export interface HealthStatus {
  status: string;
  onnx_loaded: boolean;
  model_file: string | null;
  architecture: string;
  input_height: number;
  input_width: number;
  default_scale: number;
  available_checkpoints: string[];
}

export interface ModelInfo {
  onnx_loaded: boolean;
  model_file: string | null;
  architecture: string;
  input_name: string | null;
  input_shape: Array<number | string>;
  output_shape: Array<number | string>;
  default_scale: number;
  available_checkpoints: string[];
  metadata: Record<string, unknown>;
}

export interface QuadrantCount {
  region: string;
  count: number;
  share_pct: number;
}

export interface CountResponse {
  filename: string;
  image_width: number;
  image_height: number;
  model_input_hw: number[];
  architecture: string;
  roi_mode: string;
  roi_coverage_pct: number;
  raw_full_count: number;
  raw_roi_count: number;
  calibrated_roi_count: number;
  rounded_vehicles: number;
  scale_factor: number;
  congestion_level: string;
  peak_density_val: number;
  quadrant_breakdown: QuadrantCount[];
  inference_ms: number;
  heatmap_overlay_data_url: string;
  pure_heatmap_data_url: string;
  roi_preview_data_url: string;
}

export interface AnalyticsOverview {
  csv_reports: Record<string, Array<Record<string, unknown>>>;
  json_reports: Record<string, unknown>;
  plots: string[];
  examples: string[];
}

export interface SessionLogEntry {
  id: string;
  timestamp: string;
  filename: string;
  roi_mode: string;
  roi_coverage_pct: number;
  calibrated_roi_count: number;
  rounded_vehicles: number;
  raw_full_count: number;
  congestion_level: string;
  inference_ms: number;
}
