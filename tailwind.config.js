/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tg: {
          blue: '#3390EC',
          'blue-dark': '#2B7CD3',
          'blue-light': '#4EA4F6',
          'dark-accent': '#8774E1',
          'bg-light': '#FFFFFF',
          'bg-secondary': '#F4F4F5',
          'bg-chat': '#E7EBF0',
          'bg-dark': '#212121',
          'bg-dark-secondary': '#181818',
          'bg-dark-chat': '#0F0F0F',
          'bubble-out': '#EEFFDE',
          'bubble-out-dark': '#766AC8',
          'bubble-in': '#FFFFFF',
          'bubble-in-dark': '#212121',
          'border-light': '#DFE1E5',
          'border-dark': '#2F2F2F',
          'text-primary': '#000000',
          'text-secondary': '#707579',
          'text-dark-primary': '#FFFFFF',
          'text-dark-secondary': '#AAAAAA',
          'green-online': '#0AC630',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'tg-menu': '0 4px 16px rgba(0, 0, 0, 0.12)',
        'tg-bubble': '0 1px 2px rgba(0, 0, 0, 0.08)',
        'tg-modal': '0 8px 32px rgba(0, 0, 0, 0.24)',
      },
    },
  },
  plugins: [],
};
