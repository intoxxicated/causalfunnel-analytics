/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070a1a",
        panel: "rgba(255,255,255,0.04)",
        accent: "#7c8cff",
        accent2: "#a472ff",
        ink: "#e9eeff",
        muted: "#9aa3c7",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)",
        "hero-glow":
          "radial-gradient(60% 60% at 50% 0%, rgba(124,140,255,0.35) 0%, rgba(164,114,255,0.15) 35%, transparent 70%)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,140,255,0.25), 0 12px 40px -10px rgba(124,140,255,0.45)",
        soft: "0 8px 30px -10px rgba(0,0,0,0.6)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        pulseDot: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.9" },
          "50%": { transform: "scale(1.35)", opacity: "0.5" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.4s linear infinite",
        fadeUp: "fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        pop: "pop 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        pulseDot: "pulseDot 1.8s ease-in-out infinite",
        floaty: "floaty 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
