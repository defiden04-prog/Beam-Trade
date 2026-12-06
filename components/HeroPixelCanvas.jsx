'use client';

import { useEffect, useRef } from 'react';

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export default function HeroPixelCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dots = [];
    let raf = 0;
    let alive = true;
    let px = -9999;
    let py = -9999;

    const img = new Image();
    img.src = '/theme-liberty.jpg';

    function build() {
      const rect = cv.getBoundingClientRect();
      W = Math.max(320, Math.floor(rect.width));
      H = Math.max(260, Math.floor(rect.height));
      cv.width = W;
      cv.height = H;
      dots = [];

      const step = 4;
      let data = null;
      if (img.complete && img.naturalWidth > 0) {
        const off = document.createElement('canvas');
        off.width = W;
        off.height = H;
        const ox = off.getContext('2d');
        ox.drawImage(img, 0, 0, W, H);
        data = ox.getImageData(0, 0, W, H).data;
      }

      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          let lum = 0.5;
          if (data) {
            const idx = (y * W + x) * 4;
            lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
          }
          // Ordered Bayer 4x4 threshold for crisp Orbit/Anystock dithered look
          const bx = (x / step) & 3;
          const by = (y / step) & 3;
          const threshold = (BAYER4[by][bx] + 0.5) / 16;

          const nx = x / W;
          const ny = y / H;
          // Stronger on bottom & right, fading out cleanly behind top-left headline
          const mask = Math.min(1, Math.max(0.05, ny * 1.25)) * Math.min(1, Math.max(0.15, nx * 1.1 + 0.15));
          const darkness = (1 - lum) * mask;
          if (darkness < threshold * 0.65) continue;

          dots.push({
            x,
            y,
            s: darkness > 0.52 ? 3 : 2,
            baseAlpha: Math.min(0.68, 0.18 + darkness * 0.65),
            phase: (x * 0.05 + y * 0.07) % (Math.PI * 2),
            accent: ((x * 5 + y * 11) % 31 === 0) && darkness > 0.35,
          });
        }
      }
    }

    img.onload = build;
    build();

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
    };
    const onLeave = () => {
      px = -9999;
      py = -9999;
    };
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);

    const ro = new ResizeObserver(build);
    ro.observe(cv);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function draw(now) {
      if (!alive) return;
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const shimmer = reduced ? 1 : 0.72 + 0.28 * Math.sin(t * 2.0 + d.phase);
        const dist = Math.hypot(d.x - px, d.y - py);
        const hover = dist < 120 ? (1 - dist / 120) * 0.55 : 0;
        const alpha = Math.min(0.95, d.baseAlpha * shimmer + hover);
        ctx.fillStyle = d.accent || hover > 0.25
          ? `rgba(194, 65, 12, ${alpha})`
          : `rgba(14, 13, 12, ${alpha})`;
        ctx.fillRect(d.x, d.y, d.s, d.s);
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero-pixel-canvas" aria-hidden="true" />;
}
