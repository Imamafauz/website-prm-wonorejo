/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        light: {
          primary: '#065F46',
          'on-primary': '#FFFFFF',
          'primary-dark': '#003828',
          'on-primary-dark': '#F8FAF9',
          'primary-container': '#E9F3EC',
          secondary: '#C9A86A',
          'secondary-container': '#FFEFD6',
          surface: '#F8FAF9',
          'surface-container-low': '#EFF1F0',
          'surface-container': '#FFFFFF',
          'surface-container-high': '#E9F3EC',
          'on-surface': '#141E19',
          'on-surface-variant': '#3F4944',
          outline: '#6F7973',
          'outline-variant': '#DAE5DE',
          error: '#BA1A1A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 32px rgba(0, 56, 40, 0.08)',
      },
      maxWidth: { 'page': '1200px' },
    },
  },
  plugins: [],
};
