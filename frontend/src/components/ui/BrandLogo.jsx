import React from 'react';

const SIZES = {
  sm: { mark: 'h-8', text: 'text-lg' },
  md: { mark: 'h-9', text: 'text-xl' },
  lg: { mark: 'h-11', text: 'text-2xl' },
};

/**
 * HireMe logo for the portals and sign-in pages: the same people-and-briefcase mark
 * and wordmark as the landing page (components/ui/HireMeLogo.jsx). "Hire" follows the
 * theme's heading colour; "Me" keeps the brand blue-to-cyan gradient.
 */
export default function BrandLogo({ size = 'md', showText = true, subtitle, className = '' }) {
  const s = SIZES[size] || SIZES.md;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/images/brand/hireme-mark.png"
        alt={showText ? '' : 'HireMe'}
        width={55}
        height={40}
        className={`${s.mark} w-auto shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.35)] dark:drop-shadow-none`}
      />
      {showText && (
        <span className="leading-tight">
          <span className={`block font-heading font-bold text-heading ${s.text}`}>
            Hire
            <span className="bg-gradient-to-r from-[#1065FB] to-[#08C6F3] bg-clip-text text-transparent">Me</span>
          </span>
          {subtitle && (
            <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-subtext">{subtitle}</span>
          )}
        </span>
      )}
    </span>
  );
}
