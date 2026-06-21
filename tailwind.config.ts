/**
 * Tailwind CSS Configuration — FUNZELO
 *
 * Authored from the Visual Creative Brief: bouncy spring motion, chunky
 * rounded corners, soft toy-like shadows, and the wobble signature animation.
 */

import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    // Include SDK components
    './node_modules/@rovela-ai/sdk/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          glow: 'hsl(var(--primary-glow))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        // Editorial off-palette accent — scoped to the trust strip only
        trust: {
          DEFAULT: 'hsl(var(--trust))',
          foreground: 'hsl(var(--trust-foreground))',
        },
        // Pale section-tint surfaces for scroll rhythm
        'tint-sky': 'hsl(var(--tint-sky))',
        'tint-sun': 'hsl(var(--tint-sun))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
        xl: '1.25rem',
        '2xl': '1.75rem',
        '3xl': '2.25rem',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        // Oversized display scale — 3x+ jump from supporting text
        'display-sm': ['2.75rem', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        display: ['4rem', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'display-lg': ['5.5rem', { lineHeight: '0.98', letterSpacing: '-0.03em' }],
      },
      boxShadow: {
        // Toys sitting slightly off the shelf — soft warm drop shadows
        toy: 'var(--shadow-toy)',
        elegant: 'var(--shadow-elegant)',
        glow: 'var(--shadow-glow)',
        'soft-sm': '0 4px 14px -6px hsl(28 40% 30% / 0.18)',
        'soft-lg': '0 24px 50px -18px hsl(28 40% 30% / 0.28)',
      },
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-subtle': 'var(--gradient-subtle)',
      },
      transitionDuration: {
        fast: '120ms',
        normal: '200ms',
        slow: '350ms',
        slower: '500ms',
      },
      transitionTimingFunction: {
        // Spring overshoot — the pressed-toy bounce
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'spring-in': 'cubic-bezier(0.36, 0, 0.66, -0.56)',
      },
      keyframes: {
        // Signature wobble — featured product wiggles hello
        wobble: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(1rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        wobble: 'wobble 600ms ease-in-out infinite',
        'fade-up': 'fade-up 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'pop-in': 'pop-in 350ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
      },
    },
  },
  plugins: [],
}

export default config
