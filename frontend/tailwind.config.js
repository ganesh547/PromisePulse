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
          50: '#f7f4ef',
          100: '#ebe3d8',
          200: '#d8cabc',
          300: '#bea895',
          400: '#9f826e',
          500: '#806451',
          600: '#644d40',
          700: '#463732',
          800: '#2f2926',
          900: '#1d1a18',
          950: '#0f0d0c',
        },
        gold: {
          50: '#fbf7ef',
          100: '#f1e7d5',
          200: '#e3cfaa',
          300: '#d1af78',
          400: '#b99354',
          500: '#9c7136',
          600: '#80572b',
          700: '#644324',
          800: '#45301d',
          900: '#261b11',
        },
        merlot: {
          50: '#fbf2f2',
          100: '#f1d8d7',
          200: '#dfaeac',
          300: '#ca7d7a',
          400: '#b65250',
          500: '#963032',
          600: '#7d2226',
          700: '#61191d',
          800: '#421115',
          900: '#24090b',
        },
        sand: {
          50: '#fdfbf8',
          100: '#f8f3eb',
          200: '#eee3d3',
          300: '#dec9ae',
          400: '#c8a67f',
          500: '#ab835c',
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
