/** @type {import('tailwindcss').Config} */
// Every colour is a CSS variable from index.css, so light and dark share one set of class names.
const v = name => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Variable"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        // Ledger uses one typeface: the old serif (journal text, wordmark) is Plex Sans too.
        serif: ['"IBM Plex Sans Variable"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'], // numbers only
      },
      colors: {
        canvas: v('canvas'),
        surface: v('surface'),
        sunken: v('sunken'),
        line: v('line'),
        ink: v('ink'),
        'ink-2': v('ink-2'),
        accent: v('accent'),
        'on-accent': v('on-accent'),
        'accent-soft': v('accent-soft'),
        sage: v('sage'),
        'sage-soft': v('sage-soft'),
        sky: v('sky'),
        'sky-soft': v('sky-soft'),
        peach: v('peach'),
        danger: v('danger'),
        'mood-1': v('mood-1'),
        'mood-2': v('mood-2'),
        'mood-3': v('mood-3'),
        'mood-4': v('mood-4'),
        'mood-5': v('mood-5'),
      },
      borderRadius: { card: '0.5rem' },
      transitionTimingFunction: { out: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    },
  },
  plugins: [],
};
