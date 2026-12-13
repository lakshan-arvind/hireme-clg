import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Star } from 'lucide-react';
import SmartImage from '../ui/SmartImage';
import { MEDIA } from '../../data/media';

const HIGHLIGHTS = [
  { text: 'AI skill assessment & gap analysis', dot: 'text-blue-300' },
  { text: 'Verified portfolios recruiters trust', dot: 'text-rose-300' },
  { text: 'Matched jobs, internships & mentors', dot: 'text-emerald-300' },
];

/** Visual panel shown beside the sign-in / register forms on large screens. */
export default function AuthShowcase({ title = 'Your career, accelerated by AI.', role }) {
  const reduced = useReducedMotion();
  const roleMedia = role ? MEDIA.authByRole?.[role] : null;

  if (roleMedia) {
    return (
      <motion.aside
        initial={reduced ? false : { opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex relative h-[540px] rounded-[2rem] overflow-hidden shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10 bg-[#fcfcfd] items-center justify-center p-6"
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-brand z-10" />
        <AnimatePresence mode="wait">
          <motion.img
            key={role}
            src={roleMedia.src}
            alt={roleMedia.alt}
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full object-contain select-none"
          />
        </AnimatePresence>
      </motion.aside>
    );
  }

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="keep-dark hidden lg:block relative h-[620px] rounded-[2rem] overflow-hidden shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10"
    >
      <SmartImage photo={MEDIA.auth.key} alt={MEDIA.auth.alt} w={900} h={1240} priority className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/10" />
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-brand" />

      <div className="absolute inset-x-0 bottom-0 p-9 space-y-6 text-white">
        <h2 className="text-3xl font-black leading-tight">{title}</h2>
        <ul className="space-y-2.5">
          {HIGHLIGHTS.map(({ text, dot }, i) => (
            <motion.li
              key={text}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.1 }}
              className="flex items-center gap-2.5 text-sm text-slate-100"
            >
              <CheckCircle2 className={`w-4 h-4 ${dot}`} /> {text}
            </motion.li>
          ))}
        </ul>
        <motion.figure
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4"
        >
          <div className="flex gap-0.5 mb-2" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
          </div>
          <blockquote className="text-sm text-slate-100 leading-relaxed">
            “The skill-gap report told me exactly what to learn. Three weeks later I cleared my first technical interview.”
          </blockquote>
          <figcaption className="mt-2 text-xs text-slate-300">Final-year B.Tech graduate</figcaption>
        </motion.figure>
      </div>
    </motion.aside>
  );
}
