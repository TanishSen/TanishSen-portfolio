/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary palette - deep navy blue
        primary: {
          DEFAULT: 'rgb(39 50 129)', // #273281
          light: 'rgb(58 70 153)', // Lighter version
          dark: 'rgb(30 40 102)', // Darker version
        },
        // Secondary palette - lighter blue
        secondary: {
          DEFAULT: 'rgb(61 70 139)', // #3d468b
          light: 'rgb(80 90 163)', // Lighter version
          dark: 'rgb(51 59 116)', // Darker version
        },
        // Accent - golden amber for contrast and musical warmth
        accent: {
          DEFAULT: 'rgb(230 168 23)', // #E6A817
          light: 'rgb(242 188 54)', // Lighter version
          dark: 'rgb(204 146 10)', // Darker version
        },
      },
    },
  },
  darkMode: 'class',
  plugins: [],
}

export default config
