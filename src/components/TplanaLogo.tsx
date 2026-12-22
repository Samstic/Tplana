import React, { useId } from 'react';

export interface TplanaLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  showWordmark?: boolean;
  theme?: 'auto' | 'light' | 'dark';
  centerAttraction?: boolean;
  tagline?: string;
  stacked?: boolean;
}

/**
 * Tplana Brand Logo - High Visibility & Center of Attraction
 * 
 * Features:
 * - Dimensional folding ribbon T with chat bubble, speech pill & communication dots
 * - High-chroma electric blue -> indigo -> purple gradient with specular highlights
 * - Center of attraction ambient backlight bloom & glow filters
 * - Independent light and dark theme styling with optimal contrast
 */
export const TplanaLogo: React.FC<TplanaLogoProps> = ({
  className = '',
  size = 'md',
  showWordmark = true,
  theme = 'auto',
  centerAttraction = false,
  tagline,
  stacked = false,
}) => {
  const uid = useId().replace(/:/g, '');

  const iconSizes = {
    xs: 'w-5 h-5',
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
    xl: 'w-16 h-16',
    '2xl': 'w-24 h-24',
    hero: 'w-32 h-32',
  };

  const textSizes = {
    xs: 'text-sm',
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl sm:text-4xl',
    '2xl': 'text-4xl sm:text-5xl',
    hero: 'text-5xl sm:text-6xl',
  };

  // Wordmark colors tailored independently for light & dark
  let wordmarkColor = 'text-[#0B1120] dark:text-[#F8FAFC]';
  let dotColor = 'text-blue-600 dark:text-blue-400';
  if (theme === 'light') {
    wordmarkColor = 'text-[#0B1120]';
    dotColor = 'text-blue-600';
  } else if (theme === 'dark') {
    wordmarkColor = 'text-[#F8FAFC]';
    dotColor = 'text-blue-400';
  }

  const containerClasses = stacked
    ? `flex flex-col items-center text-center gap-3 select-none ${className}`
    : `inline-flex items-center gap-3 select-none ${className}`;

  return (
    <div className={containerClasses}>
      {/* Tplana Ribbon T Icon with Chat Bubble */}
      <div
        className={`relative ${iconSizes[size]} shrink-0 flex items-center justify-center transition-transform duration-300 ${
          centerAttraction ? 'hover:scale-105' : ''
        }`}
      >
        {/* Center of Attraction: Radiant Ambient Backlight Glow */}
        {centerAttraction && (
          <>
            <div
              className="absolute -inset-4 sm:-inset-6 rounded-full bg-gradient-to-tr from-cyan-500/25 via-blue-600/30 to-purple-600/35 blur-xl pointer-events-none animate-pulse dark:opacity-90 opacity-60"
              style={{ animationDuration: '3.5s' }}
            />
            <div
              className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-md pointer-events-none"
            />
          </>
        )}

        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`w-full h-full relative z-10 transition-all duration-300 ${
            centerAttraction
              ? 'filter drop-shadow-[0_8px_20px_rgba(79,70,229,0.45)] dark:drop-shadow-[0_10px_28px_rgba(99,102,241,0.65)]'
              : 'filter drop-shadow-[0_2px_6px_rgba(37,99,235,0.25)] dark:drop-shadow-[0_2px_8px_rgba(99,102,241,0.45)]'
          }`}
        >
          <defs>
            {/* Top horizontal bar gradient with vibrant cyan-blue-indigo-violet stops */}
            <linearGradient id={`tpl-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="25%" stopColor="#2563EB" />
              <stop offset="65%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>

            {/* Specular highlight strip for top edge */}
            <linearGradient id={`tpl-specular-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.5" />
            </linearGradient>

            {/* Bottom left speech bubble tail gradient */}
            <linearGradient id={`tpl-bubble-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="40%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>

            {/* Right purple speech pill gradient */}
            <linearGradient id={`tpl-pill-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="60%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>

            {/* Center folded 3D ribbon stem - Top face illuminated */}
            <linearGradient id={`tpl-fold-light-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="45%" stopColor="#EEF2FF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#C7D2FE" stopOpacity="0.82" />
            </linearGradient>

            {/* Ribbon turn shadow - Creates realistic 3D origami depth */}
            <linearGradient id={`tpl-fold-shadow-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3730A3" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.95" />
            </linearGradient>

            {/* Glow filter for communication dots */}
            <filter id={`tpl-dot-glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#FFFFFF" floodOpacity="0.9" />
            </filter>
          </defs>

          {/* Left bottom chat bubble with pointer tail */}
          <path
            d="M26 38 C26 38 23 60 40 68 L32 79 C30 82 25 80 27 76 L30 67 C18 63 15 53 15 42 C15 34 22 38 26 38 Z"
            fill={`url(#tpl-bubble-${uid})`}
          />

          {/* Right speech pill with 3 dots */}
          <rect
            x="44"
            y="36"
            width="44"
            height="40"
            rx="20"
            fill={`url(#tpl-pill-${uid})`}
          />

          {/* Speech pill inner subtle stroke for crisp definition */}
          <rect
            x="44.5"
            y="36.5"
            width="43"
            height="39"
            rx="19.5"
            stroke="#FFFFFF"
            strokeOpacity="0.25"
            strokeWidth="1"
          />

          {/* 3 dots inside speech pill with pristine glow */}
          <circle cx="56" cy="56" r="3.2" fill="#FFFFFF" filter={`url(#tpl-dot-glow-${uid})`} />
          <circle cx="66" cy="56" r="3.2" fill="#FFFFFF" filter={`url(#tpl-dot-glow-${uid})`} />
          <circle cx="76" cy="56" r="3.2" fill="#FFFFFF" filter={`url(#tpl-dot-glow-${uid})`} />

          {/* Ribbon under-shadow forming 3D fold */}
          <path
            d="M36 32 L44 32 C44 32 40 50 35 60 C32 54 34 40 36 32 Z"
            fill={`url(#tpl-fold-shadow-${uid})`}
          />

          {/* Center folded ribbon stem forming the 'T' */}
          <path
            d="M38 32 L56 32 C56 32 55 58 48 68 C42 72 35 70 35 70 C35 70 40 54 38 32 Z"
            fill={`url(#tpl-fold-light-${uid})`}
          />

          {/* Top horizontal rounded bar completing the 'T' */}
          <rect
            x="12"
            y="18"
            width="72"
            height="19"
            rx="9.5"
            fill={`url(#tpl-top-${uid})`}
          />

          {/* Top specular reflection highlight strip */}
          <rect
            x="14"
            y="19.5"
            width="68"
            height="4.5"
            rx="2.25"
            fill={`url(#tpl-specular-${uid})`}
          />
        </svg>
      </div>

      {showWordmark && (
        <div className={stacked ? 'flex flex-col items-center' : 'flex flex-col'}>
          <div className="flex items-baseline">
            <span
              className={`font-black tracking-tight ${wordmarkColor} ${textSizes[size]} transition-colors duration-200`}
              style={{
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                letterSpacing: '-0.035em',
              }}
            >
              Tplana
            </span>
            <span className={`font-black ${textSizes[size]} ${dotColor} ml-0.5`}>
              .
            </span>
          </div>

          {tagline && (
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 mt-0.5">
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
