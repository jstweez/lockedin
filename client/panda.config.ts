import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  outdir: 'styled-system',

  theme: {
    extend: {
      // Design tokens. Use them by name in css(), such as color: 'muted'.
      tokens: {
        colors: {
          base: { value: '#1d1e21' },
          text: { value: '#ececef' },
          muted: { value: '#8d9099' },
          subtle: { value: '#a3a6ae' },
          accent: { value: '#4a7de6' },
          accentLight: { value: '#6d9bf5' },
          danger: { value: '#ff6b6b' },
          notice: { value: '#f2b45a' },
        },
        fonts: {
          sans: { value: "'Inter Variable', system-ui, sans-serif" },
          serif: { value: "'Source Serif 4 Variable', Georgia, serif" },
        },
        easings: {
          smooth: { value: 'cubic-bezier(.2, .8, .2, 1)' },
          // Overshoots a little, so pressed glass swells like it has some give.
          spring: { value: 'cubic-bezier(.3, 1.5, .5, 1)' },
        },
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(10px) scale(.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        rim: {
          to: { '--rim-angle': '360deg' },
        },
        pop: {
          from: { opacity: '0', transform: 'scale(.4)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        // The tab highlight swells into brighter glass as it moves, then settles.
        glide: {
          '0%': { transform: 'scale(1)' },
          '35%': {
            transform: 'scale(1.16, 1.08)',
            background: 'rgb(255 255 255 / .2)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .4), 0 6px 18px rgb(0 0 0 / .3)',
          },
          '75%': { transform: 'scale(.97, 1.02)' },
          '100%': { transform: 'scale(1)' },
        },
        sheen: {
          '0%': { transform: 'translateX(-120%)' },
          '60%, 100%': { transform: 'translateX(220%)' },
        },
      },
      // The glass look, shared by every floating control: layerStyle: 'glass'.
      layerStyles: {
        glass: {
          value: {
            background: 'linear-gradient(135deg, rgb(255 255 255 / .10), rgb(255 255 255 / .03))',
            // The edge is a plain border so it sits exactly on the rim; the light
            // only comes from straight above, so it never drifts off the curve.
            border: '1px solid rgb(255 255 255 / .12)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .12), 0 12px 32px rgb(0 0 0 / .35)',
            backdropFilter: 'blur(24px) saturate(180%)',
          },
        },
      },
    },
  },

  // Registered as an angle so the browser can animate it smoothly.
  globalVars: {
    '--rim-angle': { syntax: '<angle>', inherits: false, initialValue: '0deg' },
  },

  globalCss: {
    // Keeps room for the scrollbar, so pages don't shift sideways when a long one starts scrolling.
    html: { scrollbarGutter: 'stable' },
    body: {
      background: 'base',
      color: 'text',
      fontFamily: 'sans',
    },
    // Turn animations off for people who ask their device for less motion.
    '@media (prefers-reduced-motion: reduce)': {
      '*, *::before, *::after': {
        animation: 'none !important',
        transition: 'none !important',
      },
    },
  },
})
