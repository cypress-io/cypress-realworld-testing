const defaultTheme = require("tailwindcss/defaultTheme")

// Named colors for the parts of a page. Each reads a CSS variable that
// styles/global.css sets for light and dark mode, so one class works in both.
const themeColor = (name) => `rgb(var(--color-${name}) / <alpha-value>)`

module.exports = {
  // utils/colorMode.ts sets data-theme on <html>.
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "course-hero": "url('/images/course-page/course-hero.svg')",
        "course-hero-dark": "url('/images/course-page/course-hero-dark.svg')",
        "home-features": "url('/images/home/features-bg.png')",
      },

      borderColor: {
        DEFAULT: themeColor("line"),
      },

      fontFamily: {
        sans: ["Poppins", ...defaultTheme.fontFamily.sans],
      },

      colors: {
        page: themeColor("page"),
        card: themeColor("card"),
        line: themeColor("line"),
        ink: themeColor("ink"),
        quiet: themeColor("quiet"),
        link: themeColor("link"),
        accent: themeColor("accent"),
        "on-accent": themeColor("on-accent"),
        control: themeColor("control"),
        done: themeColor("done"),
        "on-done": themeColor("on-done"),
        gray: {
          50: "#F3F4FA",
          400: "#AFB3C7",
          600: "#747994",
          700: "#5A5F7A",
          800: "#434861",
          900: "#2E3247",
          1000: "#1B1E2E",
        },
        indigo: {
          50: "#F0F1FF",
          100: "#DADDFE",
          200: "#C5C9FD",
          300: "#9AA2FC",
          500: "#4956E3",
          900: "#1C236D",
          1000: "#151A50",
        },
        jade: {
          50: "#E4FBF2",
          100: "#C2F1DE",
          200: "#A3E7CB",
          300: "#69D3A7",
          700: "#00442A",
          800: "#003220",
          900: "#00291B",
          1000: "#00261A",
        },
        teal: {
          500: "#007780",
          600: "#00595D",
        },
      },
    },
  },
  plugins: [
    // https://github.com/tailwindlabs/tailwindcss-aspect-ratio
    require("@tailwindcss/aspect-ratio"),
    // https://github.com/tailwindlabs/tailwindcss-forms
    require("@tailwindcss/forms"),
    // https://github.com/tailwindlabs/tailwindcss-typography
    require("@tailwindcss/typography"),
  ],
}
