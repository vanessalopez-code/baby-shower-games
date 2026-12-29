/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage:  { DEFAULT: '#8CA88E', mid: '#7A9B7C', light: '#BCCFBD', pale: '#EEF4EF' },
        honey: { DEFAULT: '#F0D08A', light: '#F5DFA3', pale: '#FDF7E8' },
        wood:  { DEFAULT: '#2D362C', mid: '#4A5649', light: '#8A9689', pale: '#EADEC9' },
        canvas: '#F9F6F0',
        oat:   '#EADEC9',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
