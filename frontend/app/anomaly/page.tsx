"use client";

import { useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import FeatureForm from "@/components/FeatureForm";
import AnomalyResult from "@/components/AnomalyResult";
import { detectAnomaly } from "@/lib/api";
import type { AnomalyResponse } from "@/lib/types";

export default function AnomalyPage() {
  const [result,  setResult]  = useState<AnomalyResponse | null>(null);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (features: number[]) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await detectAnomaly({ features });
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Anomaly detection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">

      {/* Render free tier notice */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-yellow-500/30 bg-yellow-500/5 text-xs text-yellow-300">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-yellow-400" />
        <span>The backend is deployed on Render's free tier — it may take <span className="font-semibold">up to 60 seconds</span> to wake up after inactivity. Please be patient on the first request.</span>
      </div>

      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertTriangle className="w-6 h-6 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Anomaly Detection</h1>
          <p className="text-sm text-cyber-muted">
            Detect whether a network flow deviates from normal behaviour
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">

        {/* Left: form */}
        <div className="lg:col-span-3 space-y-5">
          <div className="cyber-panel-glow p-5">
            <p className="cyber-label mb-4">Input Features (35 values)</p>
            <FeatureForm
              onSubmit={handleSubmit}
              loading={loading}
              submitLabel="Detect Anomaly"
              submitClass="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-400 disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Right: result */}
        <div className="lg:col-span-2 space-y-5">

          {/* Info */}
          <div className="cyber-panel p-5 border-red-500/10">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-red-400" />
              <p className="text-sm font-semibold text-white">About This Model</p>
            </div>
            <div className="space-y-2 text-xs text-cyber-muted">
              <p>
                Uses the <span className="text-white font-medium">Random Forest</span> classifier
                (99.68% accuracy) to compute the anomaly score.
              </p>
              <p className="mt-2 font-medium text-cyber-text">Score = 1 − P(BENIGN)</p>
              <div className="space-y-1 mt-2">
                {[
                  { range: "0.00 – 0.20", label: "Normal",   color: "text-green-400"  },
                  { range: "0.20 – 0.50", label: "Low risk",  color: "text-orange-400" },
                  { range: "0.50 – 0.80", label: "Medium risk",color: "text-yellow-400"},
                  { range: "0.80 – 1.00", label: "High risk", color: "text-red-400"    },
                ].map(s => (
                  <div key={s.label} className="flex justify-between">
                    <span className="font-mono">{s.range}</span>
                    <span className={s.color}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400 animate-fadeIn">
              ⚠ {error}
            </div>
          )}

          {/* Result */}
          {result && <AnomalyResult result={result} />}

          {/* Placeholder */}
          {!result && !error && (
            <div className="cyber-panel p-8 text-center border-dashed">
              <AlertTriangle className="w-10 h-10 text-cyber-muted mx-auto mb-3 opacity-40" />
              <p className="text-sm text-cyber-muted">
                Submit features to see the anomaly score
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
