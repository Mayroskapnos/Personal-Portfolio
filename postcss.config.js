module.exports = {
  plugins: {
    tailwindcss: {},
    // Match CRA's handling of Tailwind gradient stops in CSS custom properties.
    "postcss-color-functional-notation": {
      preserve: true,
      enableProgressiveCustomProperties: true,
    },
    autoprefixer: {}
  }
};
