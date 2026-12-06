'use client';

import { useEffect, useRef } from 'react';

export function LightTheme() {
  useEffect(() => {
    document.body.classList.add('app-light-body');
    return () => document.body.classList.remove('app-light-body');
  }, []);
  return null;
}

export function PixelBackdrop() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    let seed = 2026;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const r = rnd();
        if (r > 0.32) continue;
        const dx = (x - w / 2) / (w / 2);
        const dy = y / h;
        const fade = Math.max(0, 1 - dx * dx * 0.65) * Math.max(0, 1 - dy * 0.85);
        const alpha = (r < 0.06 ? 0.085 : r < 0.18 ? 0.045 : 0.022) * fade;
        if (alpha < 0.004) continue;
        ctx.fillStyle = r < 0.012 ? `rgba(194,65,12,${alpha * 0.9})` : `rgba(14,13,12,${alpha})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, []);
  return (
    <div className="app-bg" aria-hidden="true">
      <canvas ref={ref} width={160} height={100} />
    </div>
  );
}
