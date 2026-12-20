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
          // Lighter than subtle, for values next to a label, such as the time in "When".
          soft: { value: '#c9ccd3' },
          // Darker than muted, for hints such as "Optional" and "0 / 280".
          faint: { value: '#6f727a' },
          danger: { value: '#ff6b6b' },
          notice: { value: '#f2b45a' },
          // A warning that isn't an error, such as logging a past day.
          caution: { value: '#f7a24a' },
        },
        fonts: {
          sans: { value: "'Inter Variable', system-ui, sans-serif" },
          serif: { value: "'Source Serif 4 Variable', Georgia, serif" },
        },
        easings: {
          smooth: { value: 'cubic-bezier(.2, .8, .2, 1)' },
          // Overshoots a little, so pressed glass swells like it has some give.
          spring: { value: 'cubic-bezier(.3, 1.5, .5, 1)' },
          // Fast at first, then a long gentle stop, like a sheet on an iPhone.
          sheet: { value: 'cubic-bezier(.32, .72, 0, 1)' },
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
        // The streak flame swaying, and its bright middle flickering on a different beat.
        flicker: {
          '0%, 100%': { transform: 'scale(1, 1) rotate(0deg)' },
          '25%': { transform: 'scale(.96, 1.06) rotate(-2.5deg)' },
          '50%': { transform: 'scale(1.03, .97) rotate(1.5deg)' },
          '75%': { transform: 'scale(.98, 1.04) rotate(-1deg)' },
        },
        flickerCore: {
          '0%, 100%': { opacity: '.9', transform: 'scale(1)' },
          '30%': { opacity: '.55', transform: 'scale(.9, 1.08)' },
          '60%': { opacity: '1', transform: 'scale(1.05, .95)' },
        },
        // A number that just changed, such as on the stepper.
        nudge: {
          from: { opacity: '.5', transform: 'scale(.88)' },
          to: { opacity: '1', transform: 'none' },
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
        fadeIn: {
          from: { opacity: '0' },
        },
        // A sheet slides up from the bottom of the screen.
        sheetIn: {
          from: { transform: 'translateY(100%)' },
        },
        // The sidebar slides in from the left.
        sidebarIn: {
          from: { transform: 'translateX(-100%)' },
        },
        // A settings page slides in from the right edge of the app's column, and back out to it.
        pageIn: {
          from: { transform: 'translateX(100%)' },
        },
        pageOut: {
          to: { transform: 'translateX(100%)' },
        },
        // Meanwhile the page under it moves a third as far and dims, then comes back.
        pagePushBack: {
          to: { transform: 'translateX(max(-30vw, -129px))', filter: 'brightness(.6)' },
        },
        pagePullForward: {
          from: { transform: 'translateX(max(-30vw, -129px))', filter: 'brightness(.6)' },
        },
        // Like sheetIn, for a card that floats above the bottom edge: it starts fully off screen.
        cardIn: {
          from: { transform: 'translateY(calc(100% + 60px))' },
        },
        // Confetti on the Logged screen. Each piece sets its own --x drift and --r spin.
        fall: {
          '0%': { transform: 'translate(0, 0) rotate(0)', opacity: '1' },
          '100%': { transform: 'translate(var(--x), 900px) rotate(var(--r))', opacity: '.9' },
        },
        // A ring that grows out of the habit icon and fades away.
        ring: {
          '0%': { transform: 'scale(.6)', opacity: '.8' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        // Rolls the streak from the old number up to the new one.
        count: {
          '0%, 55%': { transform: 'translateY(0)' },
          '75%, 100%': { transform: 'translateY(-50%)' },
        },
        sheen: {
          '0%': { transform: 'translateX(-120%)' },
          '60%, 100%': { transform: 'translateX(220%)' },
        },
        // The landing page. A square filling in on the habit grid.
        fillIn: {
          from: { opacity: '0', transform: 'scale(.3)' },
          to: { opacity: '1', transform: 'none' },
        },
        // The streak counting up to 47, from a column of numbers sliding down.
        roll: {
          from: { transform: 'translateY(-7em)' },
          to: { transform: 'translateY(0)' },
        },
        // A widget icon floating gently up and down.
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        // A notification dropping in from the top.
        dropIn: {
          '0%, 30%': { opacity: '0', transform: 'translateY(-30px) scale(.95)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        // The score gauge drawing itself. The path sets --len, its drawn length.
        sweep: {
          from: { strokeDashoffset: 'var(--len)' },
          to: { strokeDashoffset: '0' },
        },
        // The streak flame swaying on the landing page.
        sway: {
          '0%, 100%': { transform: 'scale(1) rotate(-3deg)' },
          '50%': { transform: 'scale(1.1) rotate(3deg)' },
        },
        // Three dots pulsing one after another while connecting to Google or GitHub.
        pulse: {
          '0%, 80%, 100%': { opacity: '.2', transform: 'scale(.7)' },
          '40%': { opacity: '1', transform: 'none' },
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
  conditions: {
    extend: {
      // Hover only with a mouse, so a tap on a phone doesn't leave a button lit up.
      // A disabled button doesn't react to hover or press.
      hover: {
        '@media (hover: hover) and (pointer: fine)': { '&:is(:hover, [data-hover]):not(:disabled)': '@slot' },
      },
      active: '&:is(:active, [data-active]):not(:disabled)',
    },
  },
  globalVars: {
    '--rim-angle': { syntax: '<angle>', inherits: false, initialValue: '0deg' },
  },

  globalCss: {
    // Keeps room for the scrollbar, so pages don't shift sideways when a long one starts scrolling.
    // Nothing scrolls sideways, such as while a settings page slides in from off screen.
    html: { scrollbarGutter: 'stable', overflowX: 'hidden' },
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
