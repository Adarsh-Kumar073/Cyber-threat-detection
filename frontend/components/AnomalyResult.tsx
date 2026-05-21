import { Activity, CheckCircle, AlertOctagon, Tag } from "lucide-react";
import type { AnomalyResponse } from "@/lib/types";
import { ATTACK_COLORS } from "@/lib/types";
import clsx from "clsx";

interface AnomalyResultProps {
  result: AnomalyResponse;
}

export default function AnomalyResult({ result }: AnomalyResultProps) {
  const { is_anomaly, anomaly_score, predicted_class } = result;

  // Score is 1 - P(BENIGN), so 0 = normal, 1 = anomalous
  const pct       = Math.round(anomaly_score * 100);
  const severity  = pct >= 80 ? "HIGH" : pct >= 50 ? "MEDIUM" : pct >= 20 ? "LOW" : "NONE";

  const severityColor = {
    HIGH:   "text-cyber-red",
    MEDIUM: "text-yellow-400",
    LOW:    "text-orange-400",
    NONE:   "text-cyber-green",
  }[severity];

  return (
    <div className={clsx(
      "rounded-xl border p-6 animate-slideUp",
      is_anomaly
        ? "bg-red-500/10 border-red-500/30"
        : "bg-green-500/10 border-green-500/30"
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        {is_anomaly
          ? <AlertOctagon className="w-7 h-7 text-cyber-red" />
          : <CheckCircle  className="w-7 h-7 text-cyber-green" />
        }
        <div>
          <p className="cyber-label">Anomaly Detection Result</p>
          <p className={clsx("text-2xl font-bold mt-0.5", is_anomaly ? "text-cyber-red" : "text-cyber-green")}>
            {is_anomaly ? "⚠ ANOMALY DETECTED" : "✅ NORMAL TRAFFIC"}
          </p>
        </div>
      </div>

      {/* Score gauge */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="cyber-label">Anomaly Score (1 - P(BENIGN))</span>
          <span className={clsx("text-sm font-bold", is_anomaly ? "text-cyber-red" : "text-cyber-green")}>
            {anomaly_score.toFixed(4)}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: is_anomaly
                ? "linear-gradient(90deg, #ff3355, #ef4444)"
                : "linear-gradient(90deg, #00ff88, #22c55e)",
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-cyber-muted mt-1">
          <span>0.0 — Normal</span>
          <span>1.0 — Anomalous</span>
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-black/20 rounded-lg p-3">
          <p className="cyber-label mb-1">Model</p>
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-sm text-white font-medium">Random Forest</span>
          </div>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="cyber-label mb-1">Severity</p>
          <span className={clsx("text-sm font-bold", severityColor)}>
            {severity}
          </span>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="cyber-label mb-1">Attack Class</p>
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span className={clsx("text-sm font-bold", ATTACK_COLORS[predicted_class] ?? "text-white")}>
              {predicted_class}
            </span>
          </div>
        </div>
      </div>

      {/* Score legend */}
      <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[10px]">
        {[
          { label: "NONE",   range: "0.00–0.20", color: "border-green-500/30  text-green-400"  },
          { label: "LOW",    range: "0.20–0.50", color: "border-orange-500/30 text-orange-400" },
          { label: "MEDIUM", range: "0.50–0.80", color: "border-yellow-500/30 text-yellow-400" },
          { label: "HIGH",   range: "0.80–1.00", color: "border-red-500/30    text-red-400"    },
        ].map(s => (
          <div key={s.label} className={clsx("rounded border py-1.5", s.color,
            severity === s.label ? "bg-current/10" : "opacity-40"
          )}>
            <div className="font-bold">{s.label}</div>
            <div className="opacity-70">{s.range}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
