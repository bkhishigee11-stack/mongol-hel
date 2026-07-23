import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: "rgb(var(--parchment-50) / <alpha-value>)",
          100: "rgb(var(--parchment-100) / <alpha-value>)",
          200: "rgb(var(--parchment-200) / <alpha-value>)",
          300: "rgb(var(--parchment-300) / <alpha-value>)",
        },
        steppe: {
          100: "rgb(var(--steppe-100) / <alpha-value>)",
          200: "rgb(var(--steppe-200) / <alpha-value>)",
          300: "rgb(var(--steppe-300) / <alpha-value>)",
          400: "rgb(var(--steppe-400) / <alpha-value>)",
          500: "rgb(var(--steppe-500) / <alpha-value>)",
        },
        clay: {
          200: "rgb(var(--clay-200) / <alpha-value>)",
          300: "rgb(var(--clay-300) / <alpha-value>)",
          400: "rgb(var(--clay-400) / <alpha-value>)",
          500: "rgb(var(--clay-500) / <alpha-value>)",
        },
        sky: {
          100: "rgb(var(--sky-100) / <alpha-value>)",
          200: "rgb(var(--sky-200) / <alpha-value>)",
          300: "rgb(var(--sky-300) / <alpha-value>)",
        },
        ink: {
          600: "rgb(var(--ink-600) / <alpha-value>)",
          700: "rgb(var(--ink-700) / <alpha-value>)",
          800: "rgb(var(--ink-800) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-noto-serif)", "Georgia", "serif"],
        body: ["var(--font-noto-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        soft: "14px",
        pill: "999px",
      },
      boxShadow: {
        card: "0 6px 20px -8px rgba(89, 62, 40, 0.18)",
        pop: "0 10px 28px -10px rgba(89, 62, 40, 0.3)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
