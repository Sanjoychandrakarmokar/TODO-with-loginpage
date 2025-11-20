export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#667eea",
        "primary-2": "#764ba2",
        danger: "#dc2626",
        success: "#16a34a",
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      },
      boxShadow: {
        "sm": "0 4px 12px rgba(0, 0, 0, 0.1)",
        "md": "0 8px 24px rgba(0, 0, 0, 0.12)",
        "lg": "var(--shadow)",
      },
    },
  },
  darkMode: "class",
  plugins: [],
}
