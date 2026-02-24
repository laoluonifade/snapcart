import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#111111',
        offwhite: '#F8F8F8',
        accent: '#125BFF',
        accentSoft: '#E9EFFF',
      },
      borderRadius: {
        xl2: '20px',
      },
      boxShadow: {
        card: '0 12px 32px rgba(17, 17, 17, 0.07)',
      },
      spacing: {
        18: '4.5rem',
      },
      fontFamily: {
        sans: ['Satoshi', 'Avenir Next', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
