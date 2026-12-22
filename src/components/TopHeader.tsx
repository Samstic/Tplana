import React from 'react';

export const TopHeader: React.FC = () => {
  return (
    <div className="hidden md:flex h-11 border-b border-[#E2E8F0] dark:border-[#252D3D] bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xs px-6 items-center justify-between text-xs font-medium shrink-0 select-none transition-colors">
      {/* Brand Pillars */}
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <span className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Remember</span>
        <span className="text-slate-300 dark:text-slate-600">•</span>
        <span className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Plan</span>
        <span className="text-slate-300 dark:text-slate-600">•</span>
        <span className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Create</span>
        <span className="text-slate-300 dark:text-slate-600">•</span>
        <span className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Achieve</span>
      </div>

      {/* Brand Slogan */}
      <div className="text-[11px] text-slate-400 dark:text-slate-500 tracking-wide">
        Your thoughts. Our memory. Greater results.
      </div>
    </div>
  );
};
