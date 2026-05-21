// ── API Response Types ─────────────────────────────────────────────────────

export interface HealthResponse {
  status: string;
  models_loaded: boolean;
  anomaly_model_loaded: boolean;
  version: string;
}

export interface PredictionResponse {
  prediction: string;
  confidence: number;
  model_used: string;
}

export interface AnomalyResponse {
  is_anomaly: boolean;
  anomaly_score: number;
  predicted_class: string;
}

export interface ApiError {
  error: string;
  detail: string | object;
  status_code: number;
}

// ── Request Types ──────────────────────────────────────────────────────────

export type ModelName = "rf" | "dt" | "et" | "xg" | "stk" | "knn";

export interface PredictionRequest {
  features: number[];
  model: ModelName;
}

export interface AnomalyRequest {
  features: number[];
}

// ── UI Types ───────────────────────────────────────────────────────────────

export type AttackClass =
  | "BENIGN"
  | "DoS"
  | "BruteForce"
  | "PortScan"
  | "WebAttack"
  | "Bot"
  | "Infiltration";

export interface ModelOption {
  value: ModelName;
  label: string;
  accuracy: string;
  description: string;
}

// ── Feature names (from feature_list.json — 35 features after selection) ──

export const FEATURE_NAMES: string[] = [
  "Bwd Packet Length Std",
  "Bwd Packet Length Min",
  "Average Packet Size",
  "Init_Win_bytes_backward",
  "Init_Win_bytes_forward",
  "PSH Flag Count",
  "Bwd Packets/s",
  "Avg Bwd Segment Size",
  "Bwd Packet Length Mean",
  "Packet Length Std",
  "Packet Length Mean",
  "Fwd Header Length.1",
  "Bwd Header Length",
  "Total Length of Bwd Packets",
  "min_seg_size_forward",
  "Bwd Packet Length Max",
  "Fwd Header Length",
  "act_data_pkt_fwd",
  "Max Packet Length",
  "ACK Flag Count",
  "Packet Length Variance",
  "Min Packet Length",
  "Total Length of Fwd Packets",
  "Idle Max",
  "Total Fwd Packets",
  "Fwd IAT Max",
  "Fwd Packet Length Mean",
  "Fwd Packet Length Max",
  "Fwd IAT Mean",
  "URG Flag Count",
  "Fwd PSH Flags",
  "Total Backward Packets",
  "Flow IAT Max",
  "Fwd IAT Min",
  "Fwd IAT Std",
];

export const MODEL_OPTIONS: ModelOption[] = [
  { value: "rf",  label: "Random Forest",     accuracy: "99.68%", description: "Best overall accuracy" },
  { value: "stk", label: "Stacking Ensemble", accuracy: "99.63%", description: "4-model meta-learner" },
  { value: "dt",  label: "Decision Tree",     accuracy: "99.63%", description: "Fast & interpretable" },
  { value: "xg",  label: "XGBoost",           accuracy: "99.50%", description: "Fastest training" },
  { value: "et",  label: "Extra Trees",       accuracy: "99.47%", description: "High variance reduction" },
  { value: "knn", label: "KNN",               accuracy: "94.87%", description: "k=2 nearest neighbours" },
];

export const ATTACK_COLORS: Record<string, string> = {
  BENIGN:      "text-cyber-green",
  DoS:         "text-cyber-red",
  BruteForce:  "text-orange-400",
  PortScan:    "text-cyber-yellow",
  WebAttack:   "text-purple-400",
  Bot:         "text-pink-400",
  Infiltration:"text-red-300",
};

export const ATTACK_BG: Record<string, string> = {
  BENIGN:      "bg-cyber-green/10 border-cyber-green/30",
  DoS:         "bg-cyber-red/10 border-cyber-red/30",
  BruteForce:  "bg-orange-400/10 border-orange-400/30",
  PortScan:    "bg-yellow-400/10 border-yellow-400/30",
  WebAttack:   "bg-purple-400/10 border-purple-400/30",
  Bot:         "bg-pink-400/10 border-pink-400/30",
  Infiltration:"bg-red-300/10 border-red-300/30",
};
