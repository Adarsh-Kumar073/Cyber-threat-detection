import clsx from "clsx";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: "cyan" | "green" | "red" | "yellow" | "purple";
  className?: string;
}

const colorMap = {
  cyan:   { icon: "text-cyan-400",   border: "border-cyan-500/20",   bg: "bg-cyan-500/10"   },
  green:  { icon: "text-green-400",  border: "border-green-500/20",  bg: "bg-green-500/10"  },
  red:    { icon: "text-red-400",    border: "border-red-500/20",    bg: "bg-red-500/10"    },
  yellow: { icon: "text-yellow-400", border: "border-yellow-500/20", bg: "bg-yellow-500/10" },
  purple: { icon: "text-purple-400", border: "border-purple-500/20", bg: "bg-purple-500/10" },
};

export default function StatCard({
  title, value, subtitle, icon: Icon,
  color = "cyan", className,
}: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className={clsx("cyber-panel-glow p-6 animate-slideUp", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="cyber-label mb-2">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subtitle && (
            <p className="text-xs text-cyber-muted mt-1">{subtitle}</p>
          )}
        </div>
        <div className={clsx("p-3 rounded-xl border", c.bg, c.border)}>
          <Icon className={clsx("w-6 h-6", c.icon)} />
        </div>
      </div>
    </div>
  );
}
