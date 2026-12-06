'use client';

import { useEffect, useRef, useState } from 'react';

export const BEAM_THEMES = [
  { id: 'light', label: 'Glass' },
  { id: 'london', label: 'London' },
  { id: 'paris', label: 'Metog' },
  { id: 'liberty', label: 'Liberty' },
  { id: 'rome', label: 'Rome' },
  { id: 'petra', label: 'Petra' },
  { id: 'agra', label: 'Agra' },
  { id: 'sydney', label: 'Sydney' },
  { id: 'machu', label: 'Machu Picchu' },
  { id: 'canyon', label: 'Canyon' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'quantum', label: 'Quantum' },
  { id: 'ascii', label: 'Motion' },
];

const IMAGE_THEMES = {
  london: {
    url: '/theme-london.jpg',
    veil: 'linear-gradient(180deg, rgba(244,244,241,0.44) 0%, rgba(244,244,241,0.64) 100%)',
  },
  paris: {
    url: '/theme-paris.jpg',
    veil: 'linear-gradient(180deg, rgba(244,246,245,0.44) 0%, rgba(242,244,243,0.64) 100%)',
  },
  liberty: {
    url: '/theme-liberty.jpg',
    veil: 'linear-gradient(180deg, rgba(244,246,245,0.44) 0%, rgba(242,244,243,0.64) 100%)',
  },
  rome: {
    url: '/theme-rome.jpg',
    veil: 'linear-gradient(180deg, rgba(248,244,240,0.44) 0%, rgba(246,242,238,0.64) 100%)',
  },
  petra: {
    url: '/theme-petra.jpg',
    veil: 'linear-gradient(180deg, rgba(248,243,243,0.44) 0%, rgba(246,241,241,0.64) 100%)',
  },
  agra: {
    url: '/theme-agra.jpg',
    veil: 'linear-gradient(180deg, rgba(248,244,238,0.42) 0%, rgba(246,242,236,0.62) 100%)',
  },
  sydney: {
    url: '/theme-sydney.jpg',
    veil: 'linear-gradient(180deg, rgba(243,245,248,0.42) 0%, rgba(243,244,246,0.62) 100%)',
  },
  machu: {
    url: '/theme-machu.jpg',
    veil: 'linear-gradient(180deg, rgba(243,247,242,0.42) 0%, rgba(243,246,241,0.62) 100%)',
  },
  canyon: {
    url: '/theme-canyon.jpg',
    veil: 'linear-gradient(180deg, rgba(246,243,238,0.5) 0%, rgba(244,241,236,0.68) 100%)',
  },
  cloud: {
    url: '/early-bg.jpg',
    veil: 'linear-gradient(180deg, rgba(241,240,238,0.48) 0%, rgba(241,240,238,0.7) 100%)',
  },
  quantum: {
    url: '/early-bg-2.jpg',
    veil: 'linear-gradient(180deg, rgba(8,14,14,0.54) 0%, rgba(8,14,14,0.76) 100%)',
  },
};

function PixelCanvas({ dark = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let seed = 2026;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const pixels = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const r = rnd();
        if (r > 0.34) continue;
        const dx = (x - w / 2) / (w / 2);
        const dy = y / h;
        const fade = Math.max(0.15, 1 - dx * dx * 0.55) * Math.max(0.15, 1 - dy * 0.7);
        const base = (r < 0.06 ? 0.24 : r < 0.18 ? 0.13 : 0.06) * fade;
        if (base < 0.01) continue;
        pixels.push({
          x,
          y,
          base,
          phase: rnd() * Math.PI * 2,
          speed: 1.1 + rnd() * 2.4,
          accent: r < 0.022,
        });
      }
    }

    let raf = 0;
    let alive = true;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    function draw(now) {
      if (!alive) return;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pixels.length; i++) {
        const p = pixels[i];
        const wave = reduced
          ? 1
          : 0.45 + 0.55 * Math.sin(t * p.speed + p.phase + (p.x * 0.08 + p.y * 0.12));
        const alpha = p.base * (0.55 + wave * 0.85);
        if (dark) {
          ctx.fillStyle = p.accent
            ? `rgba(0, 229, 255, ${Math.min(0.32, alpha * 1.5)})`
            : `rgba(238, 244, 243, ${alpha * 0.85})`;
        } else {
          ctx.fillStyle = p.accent
            ? `rgba(194, 65, 12, ${Math.min(0.28, alpha * 1.4)})`
            : `rgba(14, 13, 12, ${alpha})`;
        }
        ctx.fillRect(p.x, p.y, 1, 1);
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [dark]);

  return (
    <canvas
      ref={ref}
      width={160}
      height={100}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated', pointerEvents: 'none', zIndex: 1 }}
    />
  );
}

export default function SiteBackdrop() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const sync = () => {
      try {
        const saved = localStorage.getItem('beam_theme_v1') || 'light';
        setTheme(saved);
        document.documentElement.setAttribute('data-beam-theme', saved);
        const mode = saved === 'quantum' ? 'dark' : IMAGE_THEMES[saved] || saved === 'ascii' ? 'image' : 'light';
        document.documentElement.setAttribute('data-beam-mode', mode);
      } catch {}
    };
    sync();
    window.addEventListener('beam-theme-change', sync);
    return () => window.removeEventListener('beam-theme-change', sync);
  }, []);

  if (IMAGE_THEMES[theme]) {
    const cfg = IMAGE_THEMES[theme];
    return (
      <div className="site-bg" aria-hidden="true">
        <div
          className="early-bg-layer"
          style={{ backgroundImage: `url('${cfg.url}')`, opacity: 1, zIndex: -1 }}
        />
        <div style={{ position: 'fixed', inset: 0, background: cfg.veil }} />
        <PixelCanvas dark={theme === 'quantum'} />
      </div>
    );
  }

  if (theme === 'ascii') {
    return (
      <div className="site-bg" aria-hidden="true">
        <video
          src="/hero-ascii.mp4"
          autoPlay
          loop
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.34 }}
        />
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(241,240,238,0.68) 0%, rgba(241,240,238,0.84) 100%)',
          }}
        />
        <PixelCanvas />
      </div>
    );
  }

  return (
    <div className="site-bg" aria-hidden="true">
      <PixelCanvas />
    </div>
  );
}
