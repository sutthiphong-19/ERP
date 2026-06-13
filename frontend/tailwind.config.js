/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbf6",
          100: "#d6f5e8",
          200: "#b0ebd4",
          300: "#7fdbb9",
          400: "#46c696",
          500: "#1ea87a",
          600: "#148764",
          700: "#126c52",
          800: "#125643",
          900: "#124738"
        },
        ink: {
          950: "#10231d"
        },
        sand: "#f6f3ee"
      },
      boxShadow: {
        soft: "0 20px 45px rgba(16, 35, 29, 0.08)"
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "Plus Jakarta Sans", "sans-serif"]
      }
    }
  },
  plugins: []
};
