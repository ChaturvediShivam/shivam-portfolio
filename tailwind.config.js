/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        // Marketing-site type pair; both are exposed as CSS variables by
        // app/(marketing)/layout.tsx, so admin/auth (which don't set them) are unaffected.
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        // Marketing theme tokens — CSS variables defined under `.site` in globals.css,
        // switched by the `.dark` class. Admin/auth never render `.site`.
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
        "gold-line": "rgb(var(--gold-line) / <alpha-value>)",
        hair: "rgb(var(--hair) / <alpha-value>)",
        // Per-section accent inside the gold family (see app/dossier.css).
        acc: "rgb(var(--acc) / <alpha-value>)",
        consulting: {
          navy: {
            DEFAULT: "#0A192F",
            light: "#112240",
            dark: "#020C1B",
          },
          slate: {
            DEFAULT: "#64748B",
            light: "#94A3B8",
            dark: "#475569",
          },
          royal: {
            DEFAULT: "#2563EB",
            light: "#3B82F6",
            dark: "#1D4ED8",
          },
          background: {
            light: "#F8FAFC",
            dark: "#020C1B",
          },
          text: {
            light: "#0F172A",
            dark: "#F8FAFC",
          }
        },
      },
      transitionTimingFunction: {
        // Shared with lib/motion.ts EASE_CALM — one curve for CSS transitions
        // (hover/press) and Framer Motion reveals (scroll/entrance).
        calm: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
