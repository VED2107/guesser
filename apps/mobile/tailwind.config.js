const sharedConfig = require('@cipher-clash/config/tailwind');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      ...sharedConfig.default?.theme?.extend,
    },
  },
  plugins: [],
};
