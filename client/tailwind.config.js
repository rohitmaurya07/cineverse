/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cv: {
          bg: '#0f0f0f',
          surface: '#181818',
          elevated: '#222222',
          border: '#2a2a2a',
          text: '#f1f1f1',
          muted: '#aaaaaa',
          accent: '#f2542d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
