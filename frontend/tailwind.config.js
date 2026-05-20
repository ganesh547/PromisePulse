/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f3f9',
          100: '#d9e1f0',
          200: '#b3c3e1',
          300: '#8da5d2',
          400: '#6687c3',
          500: '#4069b4',
          600: '#335490',
          700: '#263f6c',
          800: '#1a2a48',
          900: '#0d1524',
          950: '#060a12',
        },
        gold: {
          50: '#fdf8ed',
          100: '#f9ecd0',
          200: '#f3d89e',
          300: '#edc46c',
          400: '#e7b03a',
          500: '#c4922a',
          600: '#9c7422',
          700: '#74571a',
          800: '#4c3a11',
          900: '#261d09',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
};
