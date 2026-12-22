/**
 * Tplana Master Design System Tokens (Locked Specification from image_3.png)
 * 
 * 1. The Core Brand Identity:
 *    - Detailed Blue-to-Purple gradient chat-T icon mark
 *    - Light Mode: Detailed gradient icon next to dark wordmark "Tplana"
 *    - Dark Mode: Detailed gradient icon next to light wordmark "Tplana"
 * 
 * 2. Color System:
 *    - Primary Blue: #2563EB
 *    - Indigo: #4F46E5
 *    - Purple: #7C3AED
 *    - Primary Gradient: linear-gradient(to right, #2563EB, #4F46E5, #7C3AED)
 *    - Light Mode Surfaces: Pure White (#FFFFFF), Secondary Light Grey (#F8FAFC, #F1F5F9), Borders (#E2E8F0)
 *    - Dark Mode Surfaces: Deep Dark Charcoal (#0B0F19, #0D1117), Card Surfaces (#161B26, #1A2234), Borders (#252D3D, #334155)
 *    - Typography: Dark Grey for light mode (#0F172A, #64748B), Light Grey for dark mode (#F8FAFC, #94A3B8)
 * 
 * 3. Typography Direction:
 *    - Typeface: Inter (geometric sans-serif)
 *    - Scales: H1 = Scale 300, H2 = Scale 200, H3 = Scale 150, Body = Scale 100, Caption = Scale 100
 * 
 * 4. Component Rules:
 *    - Buttons: Primary (Gradient), Secondary (Outlined), Tertiary (Text-only)
 *    - Icons: Only the Tplana main logo mark has a complex gradient; all secondary icons are simple line-art or filled.
 */

export const tokens = {
  colors: {
    primary: {
      blue: '#2563EB',
      indigo: '#4F46E5',
      purple: '#7C3AED',
      gradient: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600',
    },
    surfaces: {
      light: {
        bg: 'bg-[#F8FAFC]',
        card: 'bg-white',
        secondary: 'bg-[#F1F5F9]',
        border: 'border-[#E2E8F0]',
        borderSubtle: 'border-slate-100',
      },
      dark: {
        bg: 'dark:bg-[#0B0F19]',
        card: 'dark:bg-[#161B26]',
        secondary: 'dark:bg-[#1A2234]',
        border: 'dark:border-[#252D3D]',
        borderSubtle: 'dark:border-slate-800/80',
      },
    },
    typography: {
      light: {
        primary: 'text-[#0F172A]',
        secondary: 'text-[#64748B]',
        muted: 'text-[#94A3B8]',
      },
      dark: {
        primary: 'dark:text-[#F8FAFC]',
        secondary: 'dark:text-[#94A3B8]',
        muted: 'dark:text-[#64748B]',
      },
    },
  },
  typography: {
    h1: 'font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]',
    h2: 'font-sans text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]',
    h3: 'font-sans text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]',
    body: 'font-sans text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed',
    caption: 'font-sans text-xs text-[#64748B] dark:text-[#94A3B8]',
  },
  buttons: {
    primary:
      'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 shadow-xs active:scale-[0.98] transition-all cursor-pointer',
    secondary:
      'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-[#1E293B] dark:text-[#E2E8F0] bg-white dark:bg-[#161B26] border border-[#CBD5E1] dark:border-[#252D3D] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] transition-colors cursor-pointer',
    tertiary:
      'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer',
    indigo:
      'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs active:scale-[0.98] transition-all cursor-pointer',
  },
  card: 'bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] rounded-2xl shadow-xs transition-colors',
  cardHover: 'hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all',
} as const;
