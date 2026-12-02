import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx,mdx}', './content/**/*.mdx'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-aspekta)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
