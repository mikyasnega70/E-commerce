/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#5C6AC4',
        secondary: '#006EFF',
        accent: '#47C1BF',
        dark: '#1A1A2E',
      },
    },
  },
  plugins: [],
}
