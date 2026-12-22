import React, { useEffect, useState } from 'react';
import { TplanaLogo } from './TplanaLogo';
import { useTheme } from '../context/ThemeContext';

interface SplashScreenProps {
  onFinish?: () => void;
  minDurationMs?: number;
  isReady: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  minDurationMs = 650,
  isReady,
}) => {
  const { resolvedTheme } = useTheme();
  const [progress, setProgress] = useState(15);
  const [canExit, setCanExit] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Progress bar animation stepping through boot phases
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(95, Math.round((elapsed / minDurationMs) * 100));
      setProgress(pct);
    }, 40);

    // Guaranteed minimum display duration of ~0.65s (user requested ~0.5s)
    const timer = setTimeout(() => {
      setCanExit(true);
    }, minDurationMs);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [minDurationMs]);

  useEffect(() => {
    if (canExit && isReady) {
      setProgress(100);
      // Smooth fade-out transition
      const fadeTimer = setTimeout(() => {
        setFadeOut(true);
        const finishTimer = setTimeout(() => {
          onFinish?.();
        }, 300);
        return () => clearTimeout(finishTimer);
      }, 100);
      return () => clearTimeout(fadeTimer);
    }
  }, [canExit, isReady, onFinish]);

  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center select-none transition-opacity duration-300 ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${
        isDark
          ? 'bg-[#070A12] text-slate-100'
          : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Background ambient lighting effects tailored independently for Light & Dark */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {isDark ? (
          <>
            {/* Dark Mode: Cosmic Nebula Ambient Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-radial from-indigo-600/25 via-purple-700/15 to-transparent blur-3xl animate-pulse" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full bg-radial from-cyan-500/20 via-blue-600/15 to-transparent blur-2xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,10,18,0.7)_100%)]" />
          </>
        ) : (
          <>
            {/* Light Mode: Luminous Celestial Daylight Bloom */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-radial from-blue-400/15 via-indigo-300/10 to-transparent blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-radial from-sky-400/15 via-purple-300/10 to-transparent blur-2xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(248,250,252,0.6)_100%)]" />
          </>
        )}
      </div>

      {/* Center of Attraction: Logo Showcase Card */}
      <div className="relative z-10 flex flex-col items-center max-w-sm px-6 text-center animate-in fade-in zoom-in-95 duration-500">
        <div
          className={`p-8 rounded-3xl transition-all duration-300 ${
            isDark
              ? 'bg-[#0E1526]/80 border border-[#1E293B]/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl'
              : 'bg-white/85 border border-slate-200/80 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl'
          }`}
        >
          {/* Main Glowing Tplana Centerpiece Logo */}
          <div className="py-2">
            <TplanaLogo
              size="2xl"
              showWordmark={true}
              centerAttraction={true}
              stacked={true}
              theme={isDark ? 'dark' : 'light'}
            />
          </div>

          <p
            className={`text-xs font-medium tracking-wide mt-3 transition-colors ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Intelligent Workspace & Dynamic Memory
          </p>

          {/* Glowing Animated Loading Bar */}
          <div className="mt-7 w-56 mx-auto">
            <div
              className={`h-1.5 w-full rounded-full overflow-hidden ${
                isDark ? 'bg-slate-800/90 ring-1 ring-slate-700/50' : 'bg-slate-200/90 ring-1 ring-slate-300/40'
              }`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 transition-all duration-150 ease-out shadow-[0_0_12px_rgba(99,102,241,0.6)]"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Status indicators */}
            <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
                <span>Synchronizing engine</span>
              </span>
              <span className="tabular-nums font-mono text-[10px]">
                {progress}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
