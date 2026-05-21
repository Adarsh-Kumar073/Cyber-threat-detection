"use client";

import { useState } from "react";
import { Shield, Info } from "lucide-react";
import FeatureForm from "@/components/FeatureForm";
import PredictionResult from "@/components/PredictionResult";
import { predictIntrusion } from "@/lib/api";
import { MODEL_OPTIONS } from "@/lib/types";
import type { PredictionResponse, ModelName } from "@/lib/types";
import clsx from "clsx";

export default function PredictPage() {
  const [selectedModel, setSelectedModel] = useState<ModelName>("rf");
  const [result,  setResult]  = useState<PredictionResponse | null>(null);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (features: number[]) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await predictIntrusion({ features, model: selectedModel });
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Prediction failed.");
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
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <Shield className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Intrusion Detection</h1>
          <p className="text-sm text-cyber-muted">Classify a network flow using trained ML classifiers</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">

        {/* Left: model + form */}
        <div className="lg:col-span-3 space-y-5">

          {/* Model selector */}
          <div className="cyber-panel-glow p-5">
            <p className="cyber-label mb-3">Select Classifier</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MODEL_OPTIONS.map(m => (
                <button
                  key={m.value}
                  onClick={() => setSelectedModel(m.value)}
                  className={clsx(
                    "p-3 rounded-xl border text-left transition-all duration-200",
                    selectedModel === m.value
                      ? "border-cyan-500/50 bg-cyan-500/10 shadow-cyber"
                      : "border-cyber-border hover:border-cyan-500/30 hover:bg-white/[0.03]"
                  )}
                >
                  <p className={clsx("text-sm font-semibold", selectedModel === m.value ? "text-cyan-400" : "text-white")}>
                    {m.label}
                  </p>
                  <p className="text-[11px] text-cyber-muted mt-0.5">{m.accuracy} accuracy</p>
                </button>
              ))}
            </div>
          </div>

          {/* Feature input */}
          <div className="cyber-panel-glow p-5">
            <p className="cyber-label mb-4">Input Features (35 values)</p>
            <FeatureForm
              onSubmit={handleSubmit}
              loading={loading}
              submitLabel={`Classify with ${MODEL_OPTIONS.find(m => m.value === selectedModel)?.label}`}
            />
          </div>
        </div>

        {/* Right: result */}
        <div className="lg:col-span-2 space-y-5">

          {/* Info panel */}
          <div className="cyber-panel p-5 border-cyan-500/10">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-cyan-400" />
              <p className="text-sm font-semibold text-white">How it works</p>
            </div>
            <ol className="space-y-2 text-xs text-cyber-muted list-none">
              {[
                "Enter 35 normalised feature values [0–1]",
                "Select a classifier model",
                "The backend normalises and runs prediction",
                "Result shows class + confidence score",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400 animate-fadeIn">
              ⚠ {error}
            </div>
          )}

          {/* Result */}
          {result && <PredictionResult result={result} />}

          {/* Placeholder */}
          {!result && !error && (
            <div className="cyber-panel p-8 text-center border-dashed">
              <Shield className="w-10 h-10 text-cyber-muted mx-auto mb-3 opacity-40" />
              <p className="text-sm text-cyber-muted">
                Submit features to see the detection result
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
