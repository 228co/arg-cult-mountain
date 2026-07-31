/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cult: {
          bg: "#0a0a0f",
          surface: "#12121a",
          border: "#1e1e2e",
          red: "#8b0000",
          "red-bright": "#c41e3a",
          gold: "#9b870c",
          "gold-dim": "#6b5e08",
          text: "#c8c8d0",
          "text-dim": "#6a6a7a",
          "text-bright": "#e8e8f0",
        },
      },
      fontFamily: {
        display: ['"Noto Serif SC"', '"SimSun"', '"STSong"', 'Georgia', 'serif'],
        mono: ['"Courier New"', '"SimHei"', '"Microsoft YaHei"', 'Consolas', 'monospace'],
      },
      animation: {
        "glitch-1": "glitch1 0.3s infinite linear alternate-reverse",
        "glitch-2": "glitch2 0.5s infinite linear alternate-reverse",
        "scan-line": "scan 8s linear infinite",
        "flicker": "flicker 0.15s infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        glitch1: {
          "0%, 100%": { transform: "translate(0)" },
          "20%": { transform: "translate(-2px, 1px)" },
          "40%": { transform: "translate(2px, -1px)" },
          "60%": { transform: "translate(-1px, -1px)" },
          "80%": { transform: "translate(1px, 1px)" },
        },
        glitch2: {
          "0%, 100%": { transform: "translate(0)" },
          "25%": { transform: "translate(2px, -1px)" },
          "50%": { transform: "translate(-2px, 1px)" },
          "75%": { transform: "translate(1px, 1px)" },
        },
        scan: {
          "0%": { top: "-5%" },
          "100%": { top: "105%" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.8" },
        },
      },
    },
  },
  plugins: [],
};
