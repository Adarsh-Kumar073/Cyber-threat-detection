"use client";

import { useState } from "react";
import { ClipboardPaste, RotateCcw, Table, AlignLeft } from "lucide-react";
import { FEATURE_NAMES } from "@/lib/types";
import clsx from "clsx";

interface FeatureFormProps {
  onSubmit: (features: number[]) => void;
  loading: boolean;
  submitLabel: string;
  submitClass?: string;
}

type InputMode = "text" | "table";

export default function FeatureForm({
  onSubmit, loading, submitLabel, submitClass,
}: FeatureFormProps) {
  const [mode, setMode]         = useState<InputMode>("text");
  const [rawText, setRawText]   = useState("");
  const [tableVals, setTableVals] = useState<string[]>(Array(35).fill(""));
  const [error, setError]       = useState("");

  // ── Paste sample values for quick testing ──────────────────────────────────
  const fillSample = () => {
    const sample = Array.from({ length: 35 }, (_, i) =>
      parseFloat((Math.random()).toFixed(4))
    );
    if (mode === "text") {
      setRawText(sample.join(", "));
    } else {
      setTableVals(sample.map(String));
    }
    setError("");
  };

  const reset = () => {
    setRawText("");
    setTableVals(Array(35).fill(""));
    setError("");
  };

  // ── Validation & submission ────────────────────────────────────────────────
  const handleSubmit = () => {
    setError("");
    let features: number[];

    if (mode === "text") {
      const parts = rawText
        .split(/[\s,]+/)
        .map(s => s.trim())
        .filter(Boolean);
      if (parts.length !== 35) {
        setError(`Expected 35 values, got ${parts.length}.`);
        return;
      }
      features = parts.map(Number);
    } else {
      if (tableVals.some(v => v.trim() === "")) {
        setError("Please fill in all 35 feature values.");
        return;
      }
      features = tableVals.map(Number);
    }

    if (features.some(isNaN)) {
      setError("All values must be valid numbers.");
      return;
    }

    onSubmit(features);
  };

  return (
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMode("text")}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all",
            mode === "text"
              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-400"
              : "border-cyber-border text-cyber-muted hover:text-cyber-text hover:bg-white/5"
          )}
        >
          <AlignLeft className="w-4 h-4" /> Text Input
        </button>
        <button
          onClick={() => setMode("table")}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all",
            mode === "table"
              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-400"
              : "border-cyber-border text-cyber-muted hover:text-cyber-text hover:bg-white/5"
          )}
        >
          <Table className="w-4 h-4" /> Named Fields
        </button>

        <div className="ml-auto flex gap-2">
          <button
            onClick={fillSample}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border border-cyber-border text-cyber-muted hover:text-cyan-400 hover:border-cyan-500/40 transition-all"
          >
            <ClipboardPaste className="w-3.5 h-3.5" /> Sample
          </button>
          <button
            onClick={reset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border border-cyber-border text-cyber-muted hover:text-red-400 hover:border-red-500/40 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Text mode */}
      {mode === "text" && (
        <div>
          <label className="cyber-label block mb-2">
            35 feature values — comma or space separated
          </label>
          <textarea
            rows={5}
            value={rawText}
            onChange={e => { setRawText(e.target.value); setError(""); }}
            placeholder="0.12, 0.45, 0.03, 0.78, 0.55, 0.00, 0.33, 0.12, 0.45, 0.03,
0.78, 0.55, 0.00, 0.33, 0.12, 0.45, 0.03, 0.78, 0.55, 0.00,
0.33, 0.12, 0.45, 0.03, 0.78, 0.55, 0.00, 0.33, 0.12, 0.45,
0.03, 0.78, 0.55, 0.00, 0.33"
            className="cyber-input font-mono text-xs resize-none"
          />
          <p className="text-[11px] text-cyber-muted mt-1">
            All values should be normalised floats in range [0, 1]
          </p>
        </div>
      )}

      {/* Table mode */}
      {mode === "table" && (
        <div className="max-h-96 overflow-y-auto rounded-xl border border-cyber-border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-cyber-panel border-b border-cyber-border">
              <tr>
                <th className="text-left px-4 py-2.5 cyber-label w-8">#</th>
                <th className="text-left px-4 py-2.5 cyber-label">Feature Name</th>
                <th className="text-left px-4 py-2.5 cyber-label w-36">Value</th>
              </tr>
            </thead>
            <tbody>
              {FEATURE_NAMES.map((name, i) => (
                <tr key={i} className="border-b border-cyber-border/50 hover:bg-white/[0.02]">
                  <td className="px-4 py-2 text-cyber-muted text-xs font-mono">{i + 1}</td>
                  <td className="px-4 py-2 text-cyber-text text-xs">{name}</td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      max="1"
                      value={tableVals[i]}
                      onChange={e => {
                        const v = [...tableVals];
                        v[i] = e.target.value;
                        setTableVals(v);
                        setError("");
                      }}
                      placeholder="0.0"
                      className="w-full bg-cyber-bg border border-cyber-border rounded px-2 py-1.5 text-xs text-cyber-text focus:outline-none focus:border-cyan-500/60 font-mono"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5">
          ⚠ {error}
        </p>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className={clsx("w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2", submitClass ?? "cyber-button")}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Analysing…
          </>
        ) : submitLabel}
      </button>
    </div>
  );
}
