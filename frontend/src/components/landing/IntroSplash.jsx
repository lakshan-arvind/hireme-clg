import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import HireMeLogo from '../ui/HireMeLogo';
import { INTRO_STORAGE_KEY } from './introBoot';

/*
 * First-visit intro for the landing page.
 *
 * 1. "loading": the logo sits large in the centre with a loading bar while the
 *    page, its fonts and images finish loading (at least MIN_SHOW_MS).
 * 2. "moving": the logo glides and shrinks onto the navbar logo while the
 *    backdrop fades away, revealing the page.
 *
 * It plays once per browser session; see introBoot.js and the intro rules in
 * index.css for how returning visitors skip it without a flash.
 */
const MIN_SHOW_MS = 1400;
const MAX_WAIT_MS = 4000;
const GLIDE = { duration: 0.95, ease: [0.65, 0, 0.35, 1] };

const waitForPage = () => {
  const minimum = new Promise((r) => setTimeout(r, MIN_SHOW_MS));
  const loaded = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((r) => window.addEventListener('load', r, { once: true }));
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const cap = new Promise((r) => setTimeout(r, MAX_WAIT_MS));
  return Promise.race([Promise.all([minimum, loaded, fonts]), cap]);
};

export default function IntroSplash() {
  const [active, setActive] = useState(true);
  const [phase, setPhase] = useState('loading'); // 'loading' | 'moving'
  const [placed, setPlaced] = useState(false);
  const logoRef = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);

  const finish = useCallback(() => {
    try { sessionStorage.setItem(INTRO_STORAGE_KEY, '1'); } catch { /* storage unavailable */ }
    document.documentElement.classList.add('intro-seen');
    document.documentElement.style.overflow = '';
    setActive(false);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('intro-seen')) {
      setActive(false);
      return undefined;
    }
    root.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    // Centre the logo, scaled up to fit the screen (phone, tablet or desktop).
    const centre = () => {
      const el = logoRef.current;
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.min(vw < 640 ? 2.2 : 2.8, (vw * 0.8) / w);
      scale.set(s);
      x.set((vw - w * s) / 2);
      y.set((vh - h * s) / 2 - 28);
    };
    centre();
    setPlaced(true);
    window.addEventListener('resize', centre);

    let cancelled = false;
    waitForPage().then(async () => {
      if (cancelled) return;
      window.removeEventListener('resize', centre);
      const target = document.querySelector('[data-nav-logo]')?.getBoundingClientRect();
      setPhase('moving');
      if (!target || reduced) {
        setTimeout(() => !cancelled && finish(), reduced ? 250 : 0);
        return;
      }
      await Promise.all([
        animate(x, target.left, GLIDE),
        animate(y, target.top, GLIDE),
        animate(scale, 1, GLIDE),
      ]);
      if (!cancelled) finish();
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', centre);
      root.style.overflow = '';
    };
    // Runs once on mount; motion values are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!active) return null;

  const moving = phase === 'moving';
  return (
    <div className="intro-overlay fixed inset-0 z-[100]" role="status" aria-live="polite" aria-busy={!moving}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-section-main"
        initial={false}
        animate={{ opacity: moving ? 0 : 1 }}
        // Hold the backdrop until the logo is half-way, so it glides over a clean
        // surface and the page appears as the logo lands.
        transition={{ duration: reduced ? 0.25 : 0.6, delay: reduced ? 0 : 0.45, ease: 'easeInOut' }}
      />

      <motion.div
        ref={logoRef}
        className="fixed left-0 top-0 flex will-change-transform"
        style={{ x, y, scale, transformOrigin: '0 0' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: placed ? 1 : 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <HireMeLogo />
      </motion.div>

      <motion.div
        className="absolute inset-x-0 top-1/2 mt-16 flex flex-col items-center gap-3 sm:mt-20"
        initial={false}
        animate={{ opacity: moving ? 0 : 1, y: moving ? 8 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative h-1 w-40 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10 sm:w-48">
          <span className="intro-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-[#1065FB] to-[#08C6F3]" />
        </div>
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-subtext">Loading</span>
      </motion.div>
    </div>
  );
}
