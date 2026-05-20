import type {
  HealthResponse,
  PredictionRequest,
  PredictionResponse,
  AnomalyRequest,
  AnomalyResponse,
} from "./types";

// Validated at module load — fails loudly if the env var is missing.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
if (!BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. " +
    "Create frontend/.env.local and add: NEXT_PUBLIC_API_URL=http://localhost:8000"
  );
}

// ── Shared fetch wrapper ───────────────────────────────────────────────────

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    // Sends cookies / auth headers cross-origin when needed
    credentials: "include",
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    const msg =
      typeof data?.detail === "string"
        ? data.detail
        : data?.error ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

// ── API functions ──────────────────────────────────────────────────────────

export async function fetchHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/health");
}

export async function predictIntrusion(
  payload: PredictionRequest
): Promise<PredictionResponse> {
  return request<PredictionResponse>("/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function detectAnomaly(
  payload: AnomalyRequest
): Promise<AnomalyResponse> {
  return request<AnomalyResponse>("/detect-anomaly", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
