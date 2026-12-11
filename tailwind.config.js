module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { paper: '#E9EDF3', ink: '#101822', signal: '#B4400F', rule: '#DCE3EC', mute: '#3E4958', dark: '#0E1723' },
    fontFamily: { sans: ['var(--font-sans)', 'Helvetica Neue', 'Arial', 'sans-serif'], mono: ['var(--font-mono)', 'ui-monospace', 'monospace'] },
    letterSpacing: { micro: '0.14em' },
  } },
  plugins: [],
};
