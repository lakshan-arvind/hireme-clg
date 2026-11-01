import React from 'react';

/**
 * HireMe logo: the people-and-briefcase mark (transparent PNG cut from the
 * brand artwork) plus a live-text wordmark, so it stays crisp and readable in
 * both themes. "Hire" follows the theme's heading colour; "Me" keeps the brand
 * blue-to-cyan gradient.
 */
export default function HireMeLogo({ tagline = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/images/brand/hireme-mark.png"
        alt=""
        width={55}
        height={40}
        className="h-9 w-auto shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.35)] dark:drop-shadow-none sm:h-10"
      />
      <span className="leading-none">
        <span className="block font-heading text-[1.35rem] font-bold text-heading sm:text-2xl">
          Hire
          <span className="bg-gradient-to-r from-[#1065FB] to-[#08C6F3] bg-clip-text text-transparent">Me</span>
        </span>
        {tagline && (
          <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.12em] text-subtext sm:block">
            Skill-based recruitment
          </span>
        )}
      </span>
    </span>
  );
}
