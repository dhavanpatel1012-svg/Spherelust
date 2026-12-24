/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: "#0B4B5C",
          "teal-dark": "#073542",
          "teal-light": "#146175",
          "teal-soft": "#E6F0F2",
          gold: "#C9A452",
          "gold-dark": "#A88435",
          "gold-light": "#DFC27C",
          cream: "#F7F6F2",
          ink: "#10242A",
          muted: "#5A6E74",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        serif: ['"Playfair Display"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 10px 35px -10px rgba(7, 53, 66, 0.12)",
        card: "0 20px 50px -20px rgba(7, 53, 66, 0.18)",
        float: "0 24px 60px -15px rgba(7, 53, 66, 0.35)",
      },
      borderRadius: {
        "2.5xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
