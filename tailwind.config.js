import plugin from 'tailwindcss/plugin';

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0F172A',
        brand: '#6366F1',
        bg: token('bg'),
        surface: { DEFAULT: token('surface'), 2: token('surface-2') },
        fg: { DEFAULT: token('fg'), soft: token('fg-soft') },
        muted: token('muted'),
        line: token('line'),
        accent: { DEFAULT: token('accent'), fg: token('accent-fg') },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
        pop: {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        pop: 'pop 0.35s ease-out',
      },
    },
  },
  plugins: [
    // "theme-dark:" applies when the Navbar adds the "dark" class to <html>.
    // A separate variant, so the existing "dark:" (OS based) classes on other pages keep working as before.
    plugin(({ addVariant }) => addVariant('theme-dark', ':is(.dark &)')),
  ],
};
