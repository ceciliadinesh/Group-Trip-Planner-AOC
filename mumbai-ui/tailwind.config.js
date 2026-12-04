const c = (n) => `hsl(var(--${n}))`;
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { serif: ["Fraunces", "serif"], sans: ["DM Sans", "sans-serif"] },
      colors: {
        background: c("background"), foreground: c("foreground"), border: c("border"), input: c("border"), ring: c("primary"),
        primary: { DEFAULT: c("primary"), foreground: "#fff" },
        muted: { DEFAULT: c("muted"), foreground: c("muted-foreground") },
        card: { DEFAULT: c("card"), foreground: c("foreground") },
        brand: "#e09040",
      },
      borderRadius: { lg: "0.75rem", md: "0.5rem", xl: "1rem" },
    },
  },
};
