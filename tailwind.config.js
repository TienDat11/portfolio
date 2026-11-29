/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vanilla: 'var(--vanilla)',
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        indigo: 'var(--indigo)',
        'indigo-2': 'var(--indigo-2)',
        night: 'var(--night)',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
