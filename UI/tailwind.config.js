/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "#070B14",
          panel: "#121A2D",
          neon: "#2DD4FF",
          success: "#22C55E",
          danger: "#EF4444",
          warning: "#FACC15",
          violet: "#8B5CF6"
        }
      },
      boxShadow: {
        glass: "0 10px 30px rgba(45,212,255,0.08)"
      }
    }
  },
  plugins: []
};
