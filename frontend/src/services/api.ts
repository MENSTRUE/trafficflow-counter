import type { AnalyticsOverview, CountResponse, HealthStatus, ModelInfo } from "../types/traffic";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:8000";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthStatus>(res);
}

export async function fetchModelInfo(): Promise<ModelInfo> {
  const res = await fetch(`${API_BASE}/api/v1/model-info`);
  return handleResponse<ModelInfo>(res);
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const res = await fetch(`${API_BASE}/api/v1/analytics/overview`);
  return handleResponse<AnalyticsOverview>(res);
}

export async function countTrafficVehicles(params: {
  file: File;
  roiMaskFile?: File | null;
  roiPolygon?: Array<[number, number]> | null;
  scaleFactor: number;
  heatmapAlpha: number;
}): Promise<CountResponse> {
  const form = new FormData();
  form.append("file", params.file);
  if (params.roiMaskFile) {
    form.append("roi_mask", params.roiMaskFile);
  }
  if (params.roiPolygon && params.roiPolygon.length >= 3) {
    form.append("roi_polygon", JSON.stringify(params.roiPolygon));
  }
  form.append("scale_factor", params.scaleFactor.toFixed(4));
  form.append("heatmap_alpha", params.heatmapAlpha.toFixed(2));

  const res = await fetch(`${API_BASE}/api/v1/count`, {
    method: "POST",
    body: form,
  });
  return handleResponse<CountResponse>(res);
}
