import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ThemeMode } from '../types';

interface ThemeToggleProps {
  variant?: 'pill' | 'icon' | 'compact-pill' | 'segmented';
  className?: string;
  showLabels?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'compact-pill',
  className = '',
  showLabels = true,
}) => {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  if (variant === 'icon') {
    const isDark = resolvedTheme === 'dark';
    return (
      <button
        onClick={toggleTheme}
        type="button"
        className={`relative group p-2 rounded-xl border transition-all duration-300 cursor-pointer overflow-hidden ${
          isDark
            ? 'bg-[#161F32] border-[#252D3D] hover:border-indigo-500/50 text-amber-300 shadow-xs shadow-indigo-950/40'
            : 'bg-white border-slate-200 hover:border-blue-400 text-slate-700 shadow-xs shadow-slate-200/50'
        } ${className}`}
        title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        aria-label="Toggle theme"
      >
        {/* Glow backdrop effect */}
        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm ${
            isDark ? 'bg-indigo-500/15' : 'bg-amber-500/15'
          }`}
        />

        <div className="relative flex items-center justify-center w-4 h-4">
          <Sun
            className={`w-4 h-4 text-amber-400 transition-all duration-300 transform ${
              isDark
                ? 'rotate-90 scale-0 opacity-0 absolute'
                : 'rotate-0 scale-100 opacity-100'
            }`}
          />
          <Moon
            className={`w-4 h-4 text-blue-400 transition-all duration-300 transform ${
              isDark
                ? 'rotate-0 scale-100 opacity-100'
                : '-rotate-90 scale-0 opacity-0 absolute'
            }`}
          />
        </div>
      </button>
    );
  }

  if (variant === 'segmented') {
    const modes: { id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }[] = [
      { id: 'light', label: 'Light', icon: Sun },
      { id: 'dark', label: 'Dark', icon: Moon },
      { id: 'system', label: 'Auto', icon: Monitor },
    ];

    return (
      <div
        className={`inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#111726] border border-slate-200 dark:border-[#20293A] select-none ${className}`}
      >
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = theme === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setTheme(m.id)}
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#1E273A] text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive
                    ? m.id === 'light'
                      ? 'text-amber-500'
                      : m.id === 'dark'
                      ? 'text-blue-400'
                      : 'text-purple-400'
                    : ''
                }`}
              />
              {showLabels && <span>{m.label}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  // Default compact-pill: sleek dual toggle with animated sliding active thumb
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-full bg-slate-100 dark:bg-[#111726] border border-slate-200 dark:border-[#222C3E] select-none transition-colors ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        className={`relative flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium transition-all duration-200 cursor-pointer ${
          !isDark
            ? 'bg-white text-slate-900 shadow-xs font-semibold'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        title="Light theme"
      >
        <Sun className={`w-3.5 h-3.5 ${!isDark ? 'text-amber-500' : 'text-slate-400'}`} />
        {showLabels && <span>Light</span>}
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        className={`relative flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium transition-all duration-200 cursor-pointer ${
          isDark
            ? 'bg-[#1E293B] text-white shadow-xs font-semibold text-blue-300'
            : 'text-slate-400 hover:text-slate-600'
        }`}
        title="Dark theme"
      >
        <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-blue-400' : 'text-slate-400'}`} />
        {showLabels && <span>Dark</span>}
      </button>
    </div>
  );
};
