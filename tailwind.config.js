/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta MecaTrack (muestreada de ESTADIA_MecaTrack_v2.pdf)
        brand: {
          DEFAULT: "#C20008",
          dark: "#A30007",
          soft: "#FFE4E4", // avatar / fondos suaves
          tint: "#FEF2F2", // tiles y alertas
        },
        surface: "#F9FAFC", // fondo de página
        ink: "#0B0B1E", // texto principal
        line: "#E5E7EB", // bordes
        segment: "#E8ECF5", // fondo de pestañas segmentadas
        ok: "#10B981",
        warn: "#F59E0B",
        bad: "#DC2626",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.05), 0 4px 14px rgba(15,23,42,0.06)",
        brand: "0 8px 18px -4px rgba(194,0,8,0.35)",
        modal: "0 24px 60px -12px rgba(15,23,42,0.35)",
      },
      letterSpacing: {
        label: "0.08em",
      },
    },
  },
  plugins: [],
};
