import Link from "next/link";
import {
  Shield, AlertTriangle, Brain, Database,
  ArrowRight, Cpu, TrendingUp, Layers,
} from "lucide-react";
import StatCard from "@/components/StatCard";
import HealthStatus from "@/components/HealthStatus";

const ATTACK_CLASSES = [
  { name: "BENIGN",      color: "bg-green-500",  pct: "~60%" },
  { name: "DoS",         color: "bg-red-500",    pct: "~26%" },
  { name: "PortScan",    color: "bg-yellow-500", pct: "~11%" },
  { name: "BruteForce",  color: "bg-orange-500", pct: "~2%"  },
  { name: "WebAttack",   color: "bg-purple-500", pct: "~1%"  },
  { name: "Bot",         color: "bg-pink-500",   pct: "<1%"  },
  { name: "Infiltration",color: "bg-red-300",    pct: "<1%"  },
];

const MODEL_CARDS = [
  { name: "Random Forest",     acc: "99.68%", time: "3.3s",  note: "Best accuracy",       color: "text-cyan-400"   },
  { name: "Extra Trees",       acc: "99.62%", time: "1.4s",  note: "Fastest tree ensemble",color: "text-green-400"  },
  { name: "Decision Tree",     acc: "99.40%", time: "0.7s",  note: "Most interpretable",  color: "text-yellow-400" },
  { name: "XGBoost",           acc: "99.45%", time: "0.5s",  note: "Fastest training",    color: "text-orange-400" },
  { name: "Stacking Ensemble", acc: "99.40%", time: "1.9s",  note: "4-model meta-learner",color: "text-purple-400" },
  { name: "KNN (k=2)",         acc: "94.87%", time: "4.0s",  note: "Instance-based",      color: "text-pink-400"   },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-fadeIn">

      {/* Hero */}
      <div className="cyber-panel-glow p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="cyber-badge bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              ● LIVE
            </span>
            <span className="text-xs text-cyber-muted">CICIDS2017 Dataset</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Cyber Threat{" "}
            <span className="text-cyan-400 text-glow-cyan">Detection System</span>
          </h1>
          <p className="text-cyber-muted max-w-xl text-sm leading-relaxed">
            AI-powered network intrusion and anomaly detection trained on 2.2M flows
            from the CICIDS2017 benchmark dataset. Identifies 7 attack classes with up to 99.68% accuracy.
          </p>
          <div className="flex gap-3 mt-6">
            <Link href="/predict" className="cyber-button flex items-center gap-2">
              <Shield className="w-4 h-4" /> Intrusion Detection <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/anomaly" className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm border border-cyber-border text-cyber-muted hover:text-cyber-text hover:border-cyan-500/30 transition-all">
              <AlertTriangle className="w-4 h-4" /> Anomaly Detection
            </Link>
          </div>
        </div>
      </div>

      {/* Health */}
      <HealthStatus />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Dataset Size"  value="2.2M"  subtitle="network flows" icon={Database}   color="cyan"   />
        <StatCard title="Best Accuracy" value="99.68%" subtitle="Random Forest" icon={TrendingUp} color="green"  />
        <StatCard title="Attack Classes"value="7"      subtitle="inc. BENIGN"   icon={Shield}     color="red"    />
        <StatCard title="Features Used" value="35"     subtitle="after selection" icon={Layers}   color="purple" />
      </div>

      {/* Two column: attack classes + model comparison */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Attack class distribution */}
        <div className="cyber-panel-glow p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white uppercase tracking-wide">Attack Classes</h2>
          </div>
          <div className="space-y-3">
            {ATTACK_CLASSES.map(({ name, color, pct }) => (
              <div key={name} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${color}`} />
                <span className="text-sm text-cyber-text flex-1">{name}</span>
                <span className="text-xs text-cyber-muted font-mono">{pct}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Model comparison */}
        <div className="cyber-panel-glow p-6">
          <div className="flex items-center gap-2 mb-5">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white uppercase tracking-wide">Model Performance</h2>
          </div>
          <div className="space-y-3">
            {MODEL_CARDS.map(({ name, acc, time, note, color }) => (
              <div key={name} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-cyber-text truncate">{name}</p>
                  <p className="text-[11px] text-cyber-muted">{note}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-sm font-bold ${color}`}>{acc}</p>
                  <p className="text-[11px] text-cyber-muted">{time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick action cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Link href="/predict" className="cyber-panel-glow p-6 group hover:border-cyan-500/40 hover:shadow-cyber transition-all cursor-pointer block">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 group-hover:shadow-cyber transition-all">
              <Shield className="w-7 h-7 text-cyan-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-white mb-1">Intrusion Detection</h3>
              <p className="text-sm text-cyber-muted leading-relaxed">
                Classify a network flow as BENIGN or identify the specific attack type using
                6 trained classifiers — Random Forest, XGBoost, Stacking, and more.
              </p>
              <p className="text-xs text-cyan-400 mt-3 flex items-center gap-1 group-hover:gap-2 transition-all">
                Run prediction <ArrowRight className="w-3.5 h-3.5" />
              </p>
            </div>
          </div>
        </Link>

        <Link href="/anomaly" className="cyber-panel-glow p-6 group hover:border-red-500/30 hover:shadow-danger transition-all cursor-pointer block">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 group-hover:shadow-danger transition-all">
              <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-white mb-1">Anomaly Detection</h3>
              <p className="text-sm text-cyber-muted leading-relaxed">
                Detect whether a network flow deviates from normal behaviour.
                Returns an anomaly score from 0 (normal) to 1 (highly anomalous).
              </p>
              <p className="text-xs text-red-400 mt-3 flex items-center gap-1 group-hover:gap-2 transition-all">
                Detect anomaly <ArrowRight className="w-3.5 h-3.5" />
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
