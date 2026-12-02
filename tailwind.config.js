/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#14213D',
          orange: '#FCA311',
          white: '#FFFFFF',
          grey: '#E5E5E5',
          black: '#000000',
        },
        bg: {
          main: 'var(--bg-main)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          elevated: 'var(--bg-elevated)',
          chrome: 'var(--bg-chrome)',
          hover: 'var(--bg-hover)',
          selected: 'var(--bg-selected)',
          modal: 'var(--bg-modal)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          disabled: 'var(--text-disabled)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        btn: {
          'primary-bg': 'var(--btn-primary-bg)',
          'primary-text': 'var(--btn-primary-text)',
          'primary-hover': 'var(--btn-primary-hover)',
          'secondary-bg': 'var(--btn-secondary-bg)',
          'secondary-text': 'var(--btn-secondary-text)',
          'secondary-hover': 'var(--btn-secondary-hover)',
          'outline-border': 'var(--btn-outline-border)',
          'outline-text': 'var(--btn-outline-text)',
          'outline-hover': 'var(--btn-outline-hover-bg)',
        },
        status: {
          success: 'var(--status-success)',
          'success-bg': 'var(--status-success-bg)',
          error: 'var(--status-error)',
          'error-bg': 'var(--status-error-bg)',
          warning: 'var(--status-warning)',
          'warning-bg': 'var(--status-warning-bg)',
          info: 'var(--status-info)',
          'info-bg': 'var(--status-info-bg)',
        },
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
      },
    },
  },
  plugins: [],
};
