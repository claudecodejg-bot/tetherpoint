/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F2EADA',
        surface: '#FBF7EC',
        ink: '#14251A',
        muted: '#6B7A6F',
        line: '#E3D6B8',
        forest: {
          50: '#EEF4EE',
          100: '#D2E1D5',
          200: '#A6C2AC',
          300: '#7BA385',
          400: '#538664',
          500: '#2E6547',
          600: '#214F36',
          700: '#183B28',
          800: '#10291C',
          900: '#081A11',
        },
        camel: {
          50: '#FAF3E3',
          100: '#F0E0B8',
          200: '#E5C887',
          300: '#D8AE5A',
          400: '#C69645',
          500: '#A87A30',
          600: '#855F25',
          700: '#5E431A',
        },
        coral: '#B24A3B',
        rust: '#8F3B32',
        olive: '#6E7A3C',
        moss: '#4C6E4B',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 32px rgba(20, 37, 26, 0.10), 0 2px 6px rgba(20, 37, 26, 0.05)',
        pop: '0 24px 64px rgba(20, 37, 26, 0.18)',
      },
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(135deg, #0B2014 0%, #183B28 35%, #2E6547 60%, #A87A30 90%, #C69645 100%)',
        'soft-grid':
          "radial-gradient(circle at 1px 1px, rgba(20,37,26,0.09) 1px, transparent 0)",
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem' },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 12s linear infinite',
      },
    },
  },
  plugins: [],
};
