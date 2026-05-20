import { ShieldCheck, ShieldAlert, Cpu } from "lucide-react";
import type { PredictionResponse } from "@/lib/types";
import { ATTACK_COLORS, ATTACK_BG, MODEL_OPTIONS } from "@/lib/types";
import clsx from "clsx";

interface PredictionResultProps {
  result: PredictionResponse;
}

const ATTACK_ICONS: Record<string, string> = {
  BENIGN:      "✅",
  DoS:         "💣",
  BruteForce:  "🔑",
  PortScan:    "🔍",
  WebAttack:   "🌐",
  Bot:         "🤖",
  Infiltration:"🕵️",
};

export default function PredictionResult({ result }: PredictionResultProps) {
  const isBenign    = result.prediction === "BENIGN";
  const confidence  = Math.round(result.confidence * 100);
  const colorClass  = ATTACK_COLORS[result.prediction] ?? "text-cyber-text";
  const bgClass     = ATTACK_BG[result.prediction]     ?? "bg-cyber-border/20 border-cyber-border";
  const modelLabel  = MODEL_OPTIONS.find(m => m.value === result.model_used)?.label ?? result.model_used;

  return (
    <div className={clsx("rounded-xl border p-6 animate-slideUp", bgClass)}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        {isBenign
          ? <ShieldCheck className="w-7 h-7 text-cyber-green" />
          : <ShieldAlert className="w-7 h-7 text-cyber-red" />
        }
        <div>
          <p className="cyber-label">Detection Result</p>
          <p className={clsx("text-2xl font-bold mt-0.5", colorClass)}>
            {ATTACK_ICONS[result.prediction] ?? "⚠️"} {result.prediction}
          </p>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="cyber-label">Confidence</span>
          <span className={clsx("text-sm font-bold", colorClass)}>{confidence}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${confidence}%`,
              background: isBenign
                ? "linear-gradient(90deg, #00ff88, #22c55e)"
                : "linear-gradient(90deg, #ff3355, #ef4444)",
            }}
          />
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/20 rounded-lg p-3">
          <p className="cyber-label mb-1">Model Used</p>
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-sm text-white font-medium">{modelLabel}</span>
          </div>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="cyber-label mb-1">Threat Level</p>
          <span className={clsx(
            "text-sm font-bold",
            isBenign ? "text-cyber-green" : confidence > 90 ? "text-cyber-red" : "text-yellow-400"
          )}>
            {isBenign ? "NONE" : confidence > 90 ? "HIGH" : confidence > 70 ? "MEDIUM" : "LOW"}
          </span>
        </div>
      </div>

      {!isBenign && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300">
          ⚠ Malicious traffic detected. Investigate the source and apply appropriate mitigation.
        </div>
      )}
    </div>
  );
}
