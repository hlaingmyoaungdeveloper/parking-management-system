/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
        },
        app: {
          bg: "#f8fafc",
          card: "#ffffff",
          panel: "#ffffff",
          accent: "#2563eb",
          occupied: "#2563eb",
          free: "#e2e8f0",
          success: "#10b981",
          warning: "#f59e0b",
          danger: "#ef4444"
        }
      },
      boxShadow: {
        card: "0 2px 12px -2px rgba(15, 23, 42, 0.06), 0 4px 6px -1px rgba(15, 23, 42, 0.04)",
        glass: "0 10px 30px rgba(37, 99, 235, 0.08)"
      }
    }
  },
  plugins: []
};
