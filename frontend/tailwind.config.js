/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        sunken: 'var(--sunken)',
        border: 'var(--border)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          soft: 'var(--accent-soft)',
        },
        source: {
          vector: {
            fill: 'var(--src-vector-fill)',
            text: 'var(--src-vector-text)',
          },
          keyword: {
            fill: 'var(--src-keyword-fill)',
            text: 'var(--src-keyword-text)',
          },
          graph: {
            fill: 'var(--src-graph-fill)',
            text: 'var(--src-graph-text)',
          },
          error: {
            fill: 'var(--src-error-fill)',
            text: 'var(--src-error-text)',
          },
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        input: 'var(--radius-input)',
        btn: 'var(--radius-button)',
      },
      maxWidth: {
        prose: '68ch',
      },
      lineHeight: {
        relaxed: '1.6',
      },
    },
  },
  plugins: [],
};
