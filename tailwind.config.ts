import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coklat: {
          50: "#FAF6F1",
          100: "#F2E8DC",
          200: "#E4CFB6",
          300: "#CFAE88",
          400: "#B8885C",
          500: "#9C6A3F",
          600: "#7F5230",
          700: "#653F25",
          800: "#4A2E1B",
          900: "#2E1C10",
        },
        tinta: "#1C1917",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      borderRadius: { xl2: "1.25rem" },
      boxShadow: { kartu: "0 1px 2px rgba(28,25,23,.06), 0 4px 16px rgba(28,25,23,.06)" },
    },
  },
  plugins: [],
};
export default config;
