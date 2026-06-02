import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "hsl(222 18% 6%)",
        surface: "hsl(222 16% 9%)",
        elevated: "hsl(222 14% 12%)",
        border: "hsl(222 12% 18%)",
        muted: "hsl(220 8% 60%)",
        fg: "hsl(220 12% 96%)",
        primary: "hsl(190 90% 55%)",
        "primary-fg": "hsl(222 30% 6%)",
        success: "hsl(150 70% 50%)",
        warning: "hsl(38 95% 60%)",
        danger: "hsl(0 75% 60%)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
