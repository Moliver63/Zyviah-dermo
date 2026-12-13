import type { Config } from "tailwindcss";

export default {
  content: ["./shared/const.ts", "./client/index.html", "./client/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Extraído da logo e dos frascos Zyviah
        marfim: "#FBF8F2", // fundo claro
        noite: "#1B1714", // fundo escuro
        ouro: "#8A6A16", // destaque e CTA (contraste AA sobre marfim)
        grafite: "#6F675C", // texto secundário
        tinta: "#1B1714", // texto principal
        linha: "#E8DFCE",
        ghk: "#0E74A8", // azul do sérum GHK-Cu
        "ghk-claro": "#E3F1F8",
        pdrn: "#B4495F", // rosa do sérum PDRN
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "serif"],
        sans: ["'Jost'", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
