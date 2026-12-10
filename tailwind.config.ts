import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    brand: { red: "#E94B4B", yellow: "#F5C542", blue: "#3478D4" },
    ink: "#26344A", muted: "#718096", soft: "#F5F7FB" } } },
  plugins: [],
} satisfies Config;
