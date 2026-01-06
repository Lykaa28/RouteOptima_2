module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5',
        secondary: '#10b981',
        danger: '#ef4444'
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}