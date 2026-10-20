import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const SIZES = {
  sm: { box: 'w-8 h-8 rounded-lg', icon: 'w-4 h-4', text: 'text-lg' },
  md: { box: 'w-9 h-9 rounded-xl', icon: 'w-[18px] h-[18px]', text: 'text-xl' },
  lg: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5', text: 'text-2xl' },
};

/** HireMe mark: RGB gradient tile + wordmark. Readable in light and dark themes. */
export default function BrandLogo({ size = 'md', showText = true, subtitle, className = '' }) {
  const s = SIZES[size] || SIZES.md;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <motion.span
        whileHover={{ rotate: -8, scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        className={`relative ${s.box} flex items-center justify-center bg-gradient-brand shadow-md flex-shrink-0`}
      >
        <Sparkles className={`${s.icon} text-white drop-shadow`} />
      </motion.span>
      {showText && (
        <span className="leading-tight">
          <span className={`block font-heading font-black tracking-tight text-heading ${s.text}`}>
            Hire<span className="text-gradient-brand">Me</span>
          </span>
          {subtitle && (
            <span className="block text-[10px] font-bold uppercase tracking-widest text-subtext">{subtitle}</span>
          )}
        </span>
      )}
    </span>
  );
}
