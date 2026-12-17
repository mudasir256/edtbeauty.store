import type { Config } from "tailwindcss";

// Palette taken from the Dubai store (edtbeauty.com) theme settings.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#16140F", soft: "#2A2620" },
        gold: {
          DEFAULT: "#C4973F",
          deep: "#8A6418", // text-safe gold (4.6:1 on cream)
          soft: "#E6CD8E",
          pale: "#F3E7C8",
        },
        cream: { DEFAULT: "#F6F0E4", light: "#FDFBF6", dark: "#EDE3CF" },
        stone: { DEFAULT: "#57524A", muted: "#7A7368" },
        leaf: { DEFAULT: "#1E7A4F", dark: "#165C3B" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 24px 60px -30px rgba(22, 20, 15, 0.45)",
        card: "0 1px 2px rgba(22,20,15,.04), 0 8px 24px -12px rgba(22,20,15,.18)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        shine: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        pulseDot: { "0%,100%": { opacity: "1" }, "50%": { opacity: ".35" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        halo: { "0%": { transform: "scale(1)", opacity: ".7" }, "100%": { transform: "scale(1.7)", opacity: "0" } },
      },
      animation: {
        rise: "rise .7s cubic-bezier(.2,.7,.2,1) both",
        halo: "halo 2.2s cubic-bezier(0,0,.2,1) 1.2s 5 both",
        marquee: "marquee 38s linear infinite",
        shine: "shine 6s linear infinite",
        pulseDot: "pulseDot 1.6s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
