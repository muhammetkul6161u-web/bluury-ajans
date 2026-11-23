/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      screens: {
        // Yatay telefon ve kısa ekranlar (812×375, 667×375 vb.)
        short: { raw: "(max-height: 500px) and (orientation: landscape)" },
        "3xl": "2200px",
      },
      colors: {
        dark: '#0D0D0D',
        'dark-card': '#141414',
        'dark-border': 'rgba(255,255,255,0.06)',
        gold: '#C8A45A',
        'gold-dark': '#B8943D',
        'gold-light': '#D4B76A',
        silver: '#C0C0C0',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['"Playfair Display"', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      // Akışkan tipografi: 320 px telefondan 2560 px monitöre orantılı ölçeklenir
      fontSize: {
        "fluid-h1": ["clamp(2.25rem, 1.2rem + 4.5vw, 6rem)", { lineHeight: "1.1" }],
        "fluid-h2": ["clamp(2rem, 1.1rem + 2.6vw, 3.75rem)", { lineHeight: "1.25" }],
        "fluid-h3": ["clamp(1.375rem, 1rem + 1.2vw, 2.25rem)", { lineHeight: "1.3" }],
        "fluid-body": ["clamp(1rem, 0.95rem + 0.25vw, 1.25rem)", { lineHeight: "1.65" }],
        "fluid-nav": ["clamp(0.9375rem, 0.85rem + 0.2vw, 1.125rem)", { lineHeight: "1.4" }],
        "fluid-btn": ["clamp(0.8125rem, 0.75rem + 0.2vw, 1rem)", { lineHeight: "1.2" }],
        "fluid-logo": ["clamp(1.25rem, 0.9rem + 1vw, 2rem)", { lineHeight: "1" }],
      },
      keyframes: {
        scroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "scroll": "scroll 30s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
