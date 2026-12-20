/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './privacidade.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0b0b0c',
          soft: '#141416',
        },
        gold: {
          light: '#ecd39b',
          DEFAULT: '#c9a35b',
          deep: '#9a7434',
        },
        paper: '#f3efe7',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        wrap: '76rem',
      },
    },
  },
  plugins: [],
}
