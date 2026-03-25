/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#f9f9f8",
          dim: "#d4dcda",
          bright: "#f9f9f8",
          container: {
            DEFAULT: "#ebeeed",
            low: "#f2f4f3",
            high: "#e4e9e8",
            highest: "#dde4e3",
            lowest: "#ffffff",
          },
          tint: "#5f5e5e",
          variant: "#dde4e3",
        },
        "on-surface": {
          DEFAULT: "#2d3433",
          variant: "#5a6060",
        },
        primary: {
          DEFAULT: "#5f5e5e",
          dim: "#535252",
          container: "#e5e2e1",
          fixed: { DEFAULT: "#e5e2e1", dim: "#d6d4d3" },
        },
        "on-primary": {
          DEFAULT: "#faf7f6",
          container: "#525151",
          fixed: { DEFAULT: "#403f3f", variant: "#5c5b5b" },
        },
        secondary: {
          DEFAULT: "#556261",
          dim: "#495655",
          container: "#d8e5e4",
          fixed: { DEFAULT: "#d8e5e4", dim: "#c9d7d6" },
        },
        "on-secondary": {
          DEFAULT: "#eefcfa",
          container: "#475453",
          fixed: { DEFAULT: "#354241", variant: "#515e5d" },
        },
        tertiary: {
          DEFAULT: "#466370",
          dim: "#3a5764",
          container: "#ceedfd",
          fixed: { DEFAULT: "#ceedfd", dim: "#c0dfee" },
        },
        "on-tertiary": {
          DEFAULT: "#f3faff",
          container: "#3c5966",
          fixed: { DEFAULT: "#2a4753", variant: "#466370" },
        },
        outline: {
          DEFAULT: "#757c7b",
          variant: "#adb3b2",
        },
        error: {
          DEFAULT: "#9f403d",
          dim: "#4e0309",
          container: "#fe8983",
        },
        "on-error": {
          DEFAULT: "#fff7f6",
          container: "#752121",
        },
        inverse: {
          surface: "#0c0f0e",
          "on-surface": "#9c9d9c",
          primary: "#ffffff",
        },
        background: "#f9f9f8",
        "on-background": "#2d3433",
      },
      fontFamily: {
        headline: ["Manrope", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        label: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.125rem",
        lg: "0.25rem",
        xl: "0.5rem",
        full: "0.75rem",
      },
    },
  },
  plugins: [],
};
