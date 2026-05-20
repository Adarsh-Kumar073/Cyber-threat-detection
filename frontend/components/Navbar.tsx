"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Activity, AlertTriangle, LayoutDashboard } from "lucide-react";
import clsx from "clsx";

const NAV_LINKS = [
  { href: "/",        label: "Dashboard",  icon: LayoutDashboard },
  { href: "/predict", label: "Intrusion Detection", icon: Shield },
  { href: "/anomaly", label: "Anomaly Detection",   icon: AlertTriangle },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-cyber-border bg-cyber-bg/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 group-hover:shadow-cyber transition-all">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyber-green animate-pulse-slow" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-white tracking-wide">CyberGuard</p>
            <p className="text-[10px] text-cyber-muted tracking-widest uppercase">AI Threat Detection</p>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                    : "text-cyber-muted hover:text-cyber-text hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Status pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyber-border bg-cyber-panel text-xs text-cyber-muted">
          <Activity className="w-3.5 h-3.5 text-cyber-green" />
          <span>CICIDS2017</span>
        </div>
      </div>
    </header>
  );
}
