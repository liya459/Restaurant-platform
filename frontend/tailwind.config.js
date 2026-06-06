/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#8B1F1F',
        primaryDark: '#5C0F0F',
        accent: '#D98C6C',
        accentAlt: '#C76A4A',
        accentLight: '#FFF1EB',
        neutral900: '#0F172A',
        neutral700: '#475569',
        neutral500: '#94A3B8',
        surface: '#FFFFFF',

        mutedBg: '#EDE0D8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 18px rgba(12,19,31,0.06)',
        elevated: '0 20px 40px rgba(12,19,31,0.12)',
      },
      borderRadius: {
        lg: '12px',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.2, 0.9, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
