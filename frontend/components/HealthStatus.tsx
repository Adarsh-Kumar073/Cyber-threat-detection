"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, RefreshCw, Wifi } from "lucide-react";
import { fetchHealth } from "@/lib/api";
import type { HealthResponse } from "@/lib/types";

export default function HealthStatus() {
  const [health, setHealth]   = useState<HealthResponse | null>(null);
  const [error, setError]     = useState(false);
  const [loading, setLoading] = useState(true);

  const check = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch {
      setError(true);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { check(); }, []);

  const online = !error && health?.status === "healthy";

  return (
    <div className="cyber-panel-glow p-4 flex items-center justify-between gap-4 animate-fadeIn">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${online ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
          <Wifi className={`w-4 h-4 ${online ? "text-green-400" : "text-red-400"}`} />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">
            Backend API
            <span className={`ml-2 cyber-badge ${online ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
              {loading ? "checking…" : online ? "● ONLINE" : "● OFFLINE"}
            </span>
          </p>
          <p className="text-[11px] text-cyber-muted mt-0.5">
            {online
              ? `v${health?.version}  •  Models: ${health?.models_loaded ? "loaded ✓" : "not loaded ✗"}  •  Anomaly: ${health?.anomaly_model_loaded ? "ready ✓" : "not ready ✗"}`
              : "Cannot reach http://localhost:8000 — is the backend running?"}
          </p>
        </div>
      </div>
      <button
        onClick={check}
        disabled={loading}
        className="p-2 rounded-lg border border-cyber-border hover:border-cyan-500/40 text-cyber-muted hover:text-cyan-400 transition-all"
        title="Refresh"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
      </button>
    </div>
  );
}
