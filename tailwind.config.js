/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF9',
          100: '#FAF9F6',
          200: '#F4F2EC',
          300: '#EAE6DD',
          400: '#DCD6C9',
        },
        obsidian: {
          DEFAULT: '#121316',
          soft: '#1E2024',
          muted: '#343840',
        },
        cognac: {
          DEFAULT: '#C27838',
          dark: '#A66027',
          light: '#E59B5E',
          soft: '#F6E8DC',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', '"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        subtle: '0 2px 10px rgba(0, 0, 0, 0.03), 0 10px 30px rgba(0, 0, 0, 0.04)',
        float: '0 20px 40px -15px rgba(0, 0, 0, 0.07)',
      }
    },
  },
  plugins: [],
}

