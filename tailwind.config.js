module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { paper: '#FCFBF8', ink: '#111111', signal: '#E24A12', rule: '#E6E3DC', mute: '#7A776F', dark: '#0E0E10' },
    fontFamily: { sans: ['var(--font-sans)', 'Helvetica Neue', 'Arial', 'sans-serif'], mono: ['var(--font-mono)', 'ui-monospace', 'monospace'] },
    letterSpacing: { micro: '0.12em' },
  } },
  plugins: [],
};
