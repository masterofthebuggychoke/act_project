import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F8F4EB",
        parchment: "#E8DFD0",
        tan: "#C4AD91",
        sepia: "#897662",
        ink: "#3D362F",
        wax: "#8C4A3C",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "var(--font-myeongjo)", "Georgia", "serif"],
        myeongjo: ["var(--font-myeongjo)", "serif"],
        sans: ["var(--font-noto-sans-kr)", "system-ui", "sans-serif"],
        hand: ["var(--font-pen)", "cursive"],
      },
      boxShadow: {
        page: "0 1px 2px rgba(61,54,47,.06), 0 8px 24px -12px rgba(61,54,47,.25)",
        lift: "0 2px 4px rgba(61,54,47,.08), 0 18px 40px -18px rgba(61,54,47,.45)",
      },
      maxWidth: { prose: "40rem" },
    },
  },
  plugins: [],
} satisfies Config;
