import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg:       "#080c14",
          panel:    "#0d1421",
          border:   "#1a2744",
          cyan:     "#00d4ff",
          cyan2:    "#0891b2",
          green:    "#00ff88",
          red:      "#ff3355",
          yellow:   "#ffd700",
          purple:   "#a855f7",
          text:     "#c8d8e8",
          muted:    "#4a6080",
        },
      },
      fontFamily: {
        mono: ["'Courier New'", "Courier", "monospace"],
      },
      animation: {
        "pulse-slow":  "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow":        "glow 2s ease-in-out infinite alternate",
        "scan":        "scan 3s linear infinite",
        "fadeIn":      "fadeIn 0.4s ease-in",
        "slideUp":     "slideUp 0.4s ease-out",
      },
      keyframes: {
        glow: {
          "0%":   { boxShadow: "0 0 5px #00d4ff, 0 0 10px #00d4ff" },
          "100%": { boxShadow: "0 0 10px #00d4ff, 0 0 30px #00d4ff, 0 0 50px #00d4ff" },
        },
        scan: {
          "0%":   { backgroundPosition: "0 -100vh" },
          "35%, 100%": { backgroundPosition: "0 100vh" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)",    opacity: "1" },
        },
      },
      boxShadow: {
        "cyber":       "0 0 20px rgba(0, 212, 255, 0.15)",
        "cyber-lg":    "0 0 40px rgba(0, 212, 255, 0.25)",
        "danger":      "0 0 20px rgba(255, 51, 85, 0.25)",
        "success":     "0 0 20px rgba(0, 255, 136, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
