import React from 'react';

/**
 * HackMatchLogo — Clean typographic wordmark only (no icon/SVG logo mark).
 */
export const HackMatchLogo = ({ size = 'md', badgeText = null, className = '' }) => {
  const textSize = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  }[size] || 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2 font-extrabold tracking-tight ${textSize} text-slate-900 dark:text-white whitespace-nowrap select-none ${className}`}>
      <span>
        Hack<span className="text-indigo-600 dark:text-indigo-400">Match</span>
      </span>
      {badgeText && (
        <span className="text-[10px] uppercase font-mono font-semibold px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 tracking-wider">
          {badgeText}
        </span>
      )}
    </span>
  );
};

export default HackMatchLogo;
