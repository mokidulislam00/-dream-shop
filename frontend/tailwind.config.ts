import type { Config } from "tailwindcss";

// Colors are CSS variables (RGB triplets) so opacity utilities work.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: token("paper"),
        surface: token("surface"),
        ink: token("ink"),
        muted: token("muted"),
        line: token("line"),
        accent: token("accent"),
        "accent-deep": token("accent-deep"),
        "accent-soft": token("accent-soft"),
        moss: token("moss"),
        "moss-soft": token("moss-soft"),
        amber: token("amber"),
        "amber-soft": token("amber-soft"),
        danger: token("danger"),
        "danger-soft": token("danger-soft"),
      },
      // Inter is the only family. Noto Sans Bengali is listed right after it
      // purely as a per-character fallback: Inter has no Bengali glyphs, so
      // Bengali text uses it while Latin text stays in Inter. The `display`
      // key is kept as an alias so older class names still resolve.
      fontFamily: {
        sans: [
          "Inter",
          '"Noto Sans Bengali"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        display: [
          "Inter",
          '"Noto Sans Bengali"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      // Typography scale (size, line height, tracking, weight).
      fontSize: {
        // Home hero heading: 40px on phones up to 48px
        hero: [
          "clamp(2.5rem, 2.2rem + 1.2vw, 3rem)",
          { lineHeight: "1.1", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        // Page titles: 28px up to 32px
        page: [
          "clamp(1.75rem, 1.55rem + 0.8vw, 2rem)",
          { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        // Section headings: 26px up to 32px
        section: [
          "clamp(1.625rem, 1.5rem + 0.6vw, 2rem)",
          { lineHeight: "1.25", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        // Panel and card group titles
        title: [
          "1.25rem",
          { lineHeight: "1.35", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        // Product prices: 18px, 20px up to 22px for the product page
        price: ["1.125rem", { lineHeight: "1.3", fontWeight: "700" }],
        "price-lg": [
          "clamp(1.25rem, 1.15rem + 0.5vw, 1.375rem)",
          { lineHeight: "1.3", fontWeight: "700" },
        ],
      },
      borderRadius: {
        DEFAULT: "6px",
        lg: "10px",
      },
      boxShadow: {
        card: "0 1px 2px rgb(var(--ink) / 0.05), 0 4px 16px rgb(var(--ink) / 0.04)",
        pop: "0 8px 30px rgb(var(--ink) / 0.14)",
      },
      maxWidth: {
        page: "80rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
