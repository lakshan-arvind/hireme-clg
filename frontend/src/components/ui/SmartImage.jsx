import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { imageUrl } from '../../data/media';

/**
 * Lazy-loaded photo that fades in once decoded. If the image cannot load
 * (offline, blocked CDN) it falls back to a soft brand gradient instead of a broken icon.
 */
export default function SmartImage({ photo, src: localSrc, alt, w = 800, h, className = '', imgClassName = '', priority = false }) {
  const [state, setState] = useState('loading');
  const imgRef = useRef(null);
  // A bundled `src` (local asset) skips the CDN resizing below.
  const src = localSrc || imageUrl(photo, { w, h });

  // On server-rendered pages the image can finish loading before React hydrates
  // and attaches onLoad, which would leave it invisible. Check once mounted.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? 'loaded' : 'error');
  }, [src]);

  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden bg-gradient-brand-soft ${className}`}>
      {state !== 'error' && src && (
        <motion.img
          ref={imgRef}
          src={src}
          srcSet={localSrc ? undefined : `${imageUrl(photo, { w: Math.round(w / 2), h: h && Math.round(h / 2) })} ${Math.round(w / 2)}w, ${src} ${w}w`}
          sizes={localSrc ? undefined : `(max-width: 768px) 100vw, ${w}px`}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={state === 'loaded' ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      )}
      {state === 'loading' && <div className="absolute inset-0 animate-shimmer" aria-hidden="true" />}
    </div>
  );
}
