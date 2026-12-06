'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const DEFAULTS = {
  bg: '#f4f3f1',
  ink: '#0e0d0c',
  muted: '#565553',
  line: 'rgba(14,13,12,0.08)',
  pill: '#e7e6e2',
  knob: '#ffffff',
  icon: '#565553',
  bgDark: '#0e0d0c',
  inkDark: '#f1f0ee',
  mutedDark: '#9c9b96',
  lineDark: '#1f1f23',
  pillDark: '#1d1d21',
  knobDark: '#2f2f35',
  iconDark: '#c9c9cf',
  accent: '#c2410c',
  backdrop: '#f1f0ee',
  backdropDark: '#141416',
};

const hexRgb = (h) => {
  const m = h.replace('#', '');
  const n = parseInt(m.length === 3 ? m.split('').map((c) => c + c).join('') : m, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const LV = 24;

export default function AsciiFooter({
  brand = 'BEAM',
  tagline = 'Tokenized stocks, private compute, and post-quantum cryptography — SHA-256 remaining unbreakable forever.',
  columns = [],
  socials = [],
  copyright = '© 2026 Beam',
  backToTopLabel = 'Back to top ↑',
  showThemeToggle = true,
  defaultTheme = 'light',
  theme: themeProp,
  onThemeChange,
  onLinkClick,
  onBackToTop,
  ramp = ' .:-=+*#%@',
  stretch = 1.38,
  hoverRadius = 0,
  transitionMs = 1600,
  autoplay = false,
  autoplayThemeEvery = 0,
  onAutoplayStop,
  maxWidth = 1180,
  colors,
  backdrop = false,
  className,
  style,
}) {
  const C = { ...DEFAULTS, ...colors };
  const [themeState, setThemeState] = useState(defaultTheme);
  const theme = themeProp ?? themeState;
  const dark = theme === 'dark';

  const footRef = useRef(null);
  const canvasRef = useRef(null);
  const toggleRef = useRef(null);
  const [autoOn, setAutoOn] = useState(autoplay);
  const live = useRef({
    dark,
    ramp,
    accent: hexRgb(C.accent),
    hoverRadius,
    transitionMs,
    tStart: -1,
    colT: -1e9,
    ox: 0,
    oy: 0,
    maxR: 1,
    dirty: true,
    auto: autoplay,
  });
  live.current.auto = autoOn;
  const stopAuto = () => {
    if (!live.current.auto) return;
    live.current.auto = false;
    setAutoOn(false);
    onAutoplayStop?.();
  };
  const stopRef = useRef(stopAuto);
  stopRef.current = stopAuto;
  live.current.ramp = ramp;
  live.current.accent = hexRgb(C.accent);
  live.current.hoverRadius = hoverRadius;
  live.current.transitionMs = transitionMs;

  const firstTheme = useRef(true);
  useEffect(() => {
    const L = live.current;
    L.dark = dark;
    if (firstTheme.current) {
      firstTheme.current = false;
      L.colT = -1e9;
      L.dirty = true;
      return;
    }
    const cv = canvasRef.current;
    const tg = toggleRef.current;
    if (cv) {
      const cr = cv.getBoundingClientRect();
      const W = cr.width;
      const H = cr.height;
      const tr = tg
        ? tg.getBoundingClientRect()
        : { left: cr.right - 40, top: cr.top - 40, width: 0, height: 0 };
      L.ox = tr.left + tr.width / 2 - cr.left;
      L.oy = tr.top + tr.height / 2 - cr.top;
      L.maxR =
        Math.max(
          Math.hypot(L.ox, L.oy - H),
          Math.hypot(L.ox - W, L.oy - H),
          Math.hypot(L.ox, L.oy),
          Math.hypot(L.ox - W, L.oy)
        ) + 160;
    }
    L.tStart = performance.now() + 16;
    L.colT = L.tStart;
    L.dirty = true;
  }, [dark]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const L = live.current;
    let W = 0,
      H = 0,
      cw = 0,
      gw = 0,
      gh = 0,
      cells = [],
      raf = 0,
      alive = true,
      atlas = null,
      atlasFor = '';
    let px = -1e4,
      py = -1e4,
      inside = false,
      realInside = false,
      wasAuto = true,
      last = performance.now();
    const autoT0 = performance.now();
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    function build() {
      if (!cv || !ctx) return;
      W = cv.clientWidth;
      H = Math.round(W * 0.28);
      if (!W) return;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.height = H + 'px';
      cw = Math.max(5, W / 210);
      const ch = cw * 1.5;
      const m = document.createElement('canvas');
      m.width = W;
      m.height = H;
      const mx = m.getContext('2d');
      const SY = stretch;
      const R = L.ramp;
      mx.font = `800 ${H / SY}px Inter, sans-serif`;
      const sc = W / mx.measureText(brand).width;
      mx.font = `800 ${(H / SY) * sc * 0.96}px Inter, sans-serif`;
      let mt = mx.measureText(brand);
      const base = H * 1.03;
      const room = base - H * 0.03;
      if (mt.actualBoundingBoxAscent * SY > room) {
        mx.font = `800 ${(((H / SY) * sc * 0.96) * room) / (mt.actualBoundingBoxAscent * SY)}px Inter, sans-serif`;
        mt = mx.measureText(brand);
      }
      mx.save();
      mx.scale(1, SY);
      mx.fillText(brand, (W - mt.width) / 2, base / SY);
      mx.restore();
      const d = mx.getImageData(0, 0, W, H).data;
      cells = [];
      for (let y = 0; y < H; y += ch) {
        for (let x = 0; x < W; x += cw) {
          let s = 0,
            n = 0;
          for (let yy = 0; yy < ch; yy += 2) {
            for (let xx = 0; xx < cw; xx += 2) {
              const qx = Math.floor(x + xx);
              const qy = Math.floor(y + yy);
              if (qx < W && qy < H) {
                s += d[(qy * W + qx) * 4 + 3];
                n++;
              }
            }
          }
          const cov = s / n / 255;
          if (cov < 0.04) continue;
          const i = cells.length;
          const gi = Math.min(R.length - 1, Math.round(cov * (R.length - 1)));
          cells.push({
            x: x + cw / 2,
            y: y + ch / 2,
            cov,
            g: R[gi],
            gi,
            heat: 0,
            delay: rnd(i) * 0.35,
            seed: rnd(i + 7),
            wait: 0,
          });
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gw = Math.ceil(cw * 1.4);
      gh = Math.ceil(ch * 1.15);
      atlasFor = '';
      L.dirty = true;
    }

    function ensureAtlas() {
      const key = L.ramp + '|' + L.accent + '|' + gw;
      if (atlas && atlasFor === key) return;
      atlasFor = key;
      const R = L.ramp;
      atlas = document.createElement('canvas');
      atlas.width = R.length * gw * dpr;
      atlas.height = (LV + 1) * gh * dpr;
      const ax = atlas.getContext('2d');
      ax.scale(dpr, dpr);
      ax.font = `500 ${Math.round(cw * 1.35)}px "JetBrains Mono", ui-monospace, monospace`;
      ax.textAlign = 'center';
      ax.textBaseline = 'middle';
      for (let r = 0; r <= LV; r++) {
        const l = Math.round(18 + ((232 - 18) * r) / (LV - 1));
        ax.fillStyle = r === LV ? `rgb(${L.accent})` : `rgb(${l},${l},${Math.min(255, l + 6)})`;
        for (let k = 1; k < R.length; k++) ax.fillText(R[k], k * gw + gw / 2, r * gh + gh / 2);
      }
    }

    const pos = (e) => {
      stopRef.current();
      const r = cv.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      inside = true;
      realInside = true;
      L.dirty = true;
    };
    const leave = () => {
      inside = false;
      realInside = false;
      px = py = -1e4;
    };
    cv.addEventListener('pointermove', pos);
    cv.addEventListener('pointerdown', pos);
    cv.addEventListener('pointerleave', leave);

    function frame(now) {
      if (!alive || !ctx) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const R = L.ramp;
      const TD = L.transitionMs;
      const tt = L.tStart < 0 ? -1 : Math.max(0, (now - L.tStart) / TD);
      const waving = tt >= 0 && tt <= 1;
      if (tt > 1) L.tStart = -1;
      const ring = waving ? L.maxR * (0.5 - 0.5 * Math.cos(Math.PI * tt)) : -1;
      if (L.auto) {
        const k = (now - autoT0) / 1000;
        px = W * (0.5 + 0.42 * Math.sin(k * 0.5));
        py = H * (0.48 + 0.2 * Math.sin(k * 1.0));
        inside = true;
      } else if (wasAuto) {
        wasAuto = false;
        if (!realInside) {
          inside = false;
          px = py = -1e4;
        }
      }
      let active = waving || inside || now - L.colT < 1050;
      const r = L.hoverRadius || Math.max(120, W * 0.13);
      const t = now / 1000;
      for (const c of cells) {
        if (inside) {
          const d = Math.hypot(c.x - px, c.y - py);
          const k = Math.max(0, 1 - d / r);
          if (k > 0) {
            c.wait += dt;
            if (c.wait > c.delay * (1 - k)) c.heat = Math.min(1, c.heat + dt * 6 * k);
          } else c.wait = 0;
        }
        if (c.heat > 0 && !(inside && Math.hypot(c.x - px, c.y - py) < r)) {
          c.heat = Math.max(0, c.heat - dt * (1.4 + c.seed * 1.6));
        }
        if (c.heat > 0.001) active = true;
      }
      if (active || L.dirty) {
        L.dirty = false;
        ctx.clearRect(0, 0, W, H);
        const ct = Math.min(1, Math.max(0, (now - L.colT) / 1000));
        const mixK = L.dark ? ct : 1 - ct;
        ensureAtlas();
        if (!atlas) return;
        const n1 = R.length - 1,
          tick14 = t * 14,
          tick9 = t * 9,
          shPhase = t * 6;
        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          let gi = c.gi,
            rot = 0,
            accent = false;
          const baseL = 158 - 104 * mixK,
            baseA = 0.35 + 0.2 * mixK + c.cov * (0.5 - 0.1 * mixK),
            isDark = mixK > 0.5;
          let Lv = baseL,
            A = baseA;
          if (c.heat > 0.02) {
            if (c.heat < 0.98 || ((tick9 + c.seed * 10) | 0) % 7 === 0) {
              gi = 1 + (((tick14 + c.seed * 40) | 0) % n1);
            }
            const sw = Math.sin((c.x + c.y * 0.6) / 46 - shPhase);
            const sh = sw > 0 ? sw ** 6 * 0.45 * c.heat : 0;
            Lv = baseL + ((isDark ? 205 : 18) - baseL) * c.heat * (1 - sh);
            A = baseA + (1 - baseA) * c.heat;
          }
          if (waving) {
            const dx = Math.hypot(c.x - L.ox, c.y - L.oy) - ring;
            if (dx > -140 && dx < 140) {
              const w = 1 - Math.abs(dx) / 140;
              const e = w * w * (3 - 2 * w);
              if (e > 0.02) {
                rot = (c.seed - 0.5) * Math.PI * 1.4 * e;
                gi = Math.max(1, Math.min(n1, Math.round((c.cov * 0.6 + 0.4 * e) * n1)));
                accent = true;
                A = baseA * (1 - e) + e;
              }
            }
          }
          const row = accent
            ? LV
            : Math.max(0, Math.min(LV - 1, Math.round(((Lv - 18) / (232 - 18)) * (LV - 1))));
          ctx.globalAlpha = A > 1 ? 1 : A;
          const sx = gi * gw * dpr,
            sy = row * gh * dpr,
            sW = gw * dpr,
            sH = gh * dpr;
          if (rot) {
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(rot);
            ctx.drawImage(atlas, sx, sy, sW, sH, -gw / 2, -gh / 2, gw, gh);
            ctx.restore();
          } else ctx.drawImage(atlas, sx, sy, sW, sH, c.x - gw / 2, c.y - gh / 2, gw, gh);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }

    const fonts = document.fonts;
    const want = ['800 100px Inter', '500 11px "JetBrains Mono"'];
    const face = (fam, w) =>
      !!fonts &&
      [...fonts].some(
        (f) => f.family.replace(/["']/g, '') === fam && String(f.weight) === w && f.status === 'loaded'
      );
    const have = () => !fonts || (face('Inter', '800') && face('JetBrains Mono', '500'));
    build();
    raf = requestAnimationFrame(frame);
    let tries = 0,
      fontTimer = 0;
    const ask = () => {
      if (!alive || !fonts) return;
      if (have()) {
        build();
        return;
      }
      Promise.all(want.map((f) => fonts.load(f).catch(() => []))).then(() => {
        if (!alive) return;
        if (have()) build();
        else if (++tries < 24) fontTimer = window.setTimeout(ask, 250);
      });
    };
    ask();
    const onFonts = () => {
      if (alive && have()) build();
    };
    fonts?.addEventListener?.('loadingdone', onFonts);
    const ro = new ResizeObserver(() => {
      if (alive) build();
    });
    ro.observe(cv);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(fontTimer);
      fonts?.removeEventListener?.('loadingdone', onFonts);
      ro.disconnect();
      cv.removeEventListener('pointermove', pos);
      cv.removeEventListener('pointerdown', pos);
      cv.removeEventListener('pointerleave', leave);
    };
  }, [brand, stretch, ramp]);

  const darkRef = useRef(dark);
  darkRef.current = dark;
  const flip = () => {
    const next = darkRef.current ? 'light' : 'dark';
    if (themeProp === undefined) setThemeState(next);
    onThemeChange?.(next);
  };
  const flipRef = useRef(flip);
  flipRef.current = flip;
  const toggle = () => {
    stopAuto();
    flip();
  };
  useEffect(() => {
    if (!autoOn || !showThemeToggle || !autoplayThemeEvery) return;
    const id = window.setInterval(() => {
      if (live.current.auto) flipRef.current();
    }, autoplayThemeEvery);
    return () => clearInterval(id);
  }, [autoOn, showThemeToggle, autoplayThemeEvery]);

  const click = (l) => (e) => {
    if (!l.href) e.preventDefault();
    stopAuto();
    l.onClick?.();
    onLinkClick?.(l);
  };
  const toTop = (e) => {
    e.preventDefault();
    stopAuto();
    if (onBackToTop) onBackToTop();
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const vars = {
    '--af-bg': C.bg,
    '--af-ink': C.ink,
    '--af-mute': C.muted,
    '--af-line': C.line,
    '--af-pill': C.pill,
    '--af-knob': C.knob,
    '--af-icon': C.icon,
    '--af-bg-d': C.bgDark,
    '--af-ink-d': C.inkDark,
    '--af-mute-d': C.mutedDark,
    '--af-line-d': C.lineDark,
    '--af-pill-d': C.pillDark,
    '--af-knob-d': C.knobDark,
    '--af-icon-d': C.iconDark,
    '--af-page': C.backdrop,
    '--af-page-d': C.backdropDark,
    '--af-max': `${maxWidth}px`,
    '--af-accent': C.accent,
  };

  const renderLink = (l) => {
    if (l.external && l.href) {
      return (
        <a key={l.label} href={l.href} target="_blank" rel="noreferrer" onClick={click(l)}>
          {l.label}
        </a>
      );
    }
    if (l.href && l.href.startsWith('/')) {
      return (
        <Link key={l.label} href={l.href} onClick={click(l)}>
          {l.label}
        </Link>
      );
    }
    return (
      <a key={l.label} href={l.href || '#'} onClick={click(l)}>
        {l.label}
      </a>
    );
  };

  return (
    <div
      className={
        'af' +
        (backdrop ? ' af-backdrop' : '') +
        (dark ? ' af-dark' : '') +
        (className ? ' ' + className : '')
      }
      style={{ ...vars, ...style }}
    >
      <style>{CSS}</style>
      <footer ref={footRef} className="af-foot">
        <div className="af-top">
          <div className="af-brand">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <img src="/beam-logo.webp" alt={brand} width={28} height={22} style={{ borderRadius: 6 }} />
              <b>{brand}</b>
            </div>
            {tagline && <p>{tagline}</p>}
          </div>
          {columns.map((col) => (
            <div className="af-col" key={col.title}>
              <h4>{col.title}</h4>
              {col.links.map(renderLink)}
            </div>
          ))}
        </div>
        <div className="af-bot">
          <div>{copyright}</div>
          <div className="af-r">
            {socials.map(renderLink)}
            {backToTopLabel && (
              <a href="#" onClick={toTop}>
                {backToTopLabel}
              </a>
            )}
            {showThemeToggle && (
              <button
                ref={toggleRef}
                type="button"
                className="af-tg"
                onClick={toggle}
                aria-pressed={dark}
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                <span className="af-knob">
                  <svg className="af-sun" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                  <svg className="af-moon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
                  </svg>
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="af-mark">
          <canvas ref={canvasRef} aria-label={brand} role="img" />
          <div className="af-pb" aria-hidden="true">
            <div />
            <div />
            <div />
            <div />
          </div>
        </div>
      </footer>
    </div>
  );
}

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;800&family=JetBrains+Mono:wght@500&display=swap');
:where(.af) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; }
:where(.af) :where(*), :where(.af) :where(*)::before, :where(.af) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.af) :where(svg) { display: revert; vertical-align: revert; }
:where(.af) :where(canvas) { display: block; max-width: none; }
:where(.af) :where(button) { font: inherit; color: inherit; background: none; cursor: pointer; }
:where(.af) :where(h4) { font-size: inherit; font-weight: inherit; }

.af { box-sizing: border-box; width: 100%; padding: 24px 16px 28px; font-family: Inter, ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased; position: relative; z-index: 2; }
.af .af-foot { --bg: var(--af-bg); --ink: var(--af-ink); --mute: var(--af-mute); --line: var(--af-line); --pill: var(--af-pill); --knob: var(--af-knob); --icon: var(--af-icon);
  position: relative; max-width: var(--af-max); width: 100%; margin: 0 auto; background: var(--bg); border: 1px solid rgba(14,13,12,.09); border-radius: 28px; padding: 44px 44px 0; overflow: hidden; isolation: isolate;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.75), 0 18px 40px -26px rgba(14,13,12,.22);
  transition: background-color 1s cubic-bezier(.4,0,.2,1), border-color 1s ease; }
.af.af-dark .af-foot { --bg: var(--af-bg-d); --ink: var(--af-ink-d); --mute: var(--af-mute-d); --line: var(--af-line-d); --pill: var(--af-pill-d); --knob: var(--af-knob-d); --icon: var(--af-icon-d); border-color: rgba(255,255,255,.08); }
.af .af-top *, .af .af-bot, .af .af-bot * { transition: color .8s cubic-bezier(.4,0,.2,1), border-color .8s ease, background-color .8s ease; }
.af .af-top { display: grid; grid-template-columns: 1.4fr repeat(4, 1fr); gap: 32px; }
.af .af-brand b { font: 600 17px Inter, sans-serif; color: var(--ink); letter-spacing: .12em; }
.af .af-brand p { margin-top: 10px; font: 400 13.5px/1.6 Inter, sans-serif; color: var(--mute); max-width: 270px; }
.af .af-col h4 { font: 500 12.5px Inter, sans-serif; color: var(--ink); margin-bottom: 14px; }
.af .af-col a { display: block; font: 400 13.5px Inter, sans-serif; color: var(--mute); margin-bottom: 10px; text-decoration: none; cursor: pointer; }
.af .af-col a:hover, .af .af-bot a:hover { color: var(--ink); }
.af .af-bot { display: flex; justify-content: space-between; align-items: center; gap: 16px; font: 400 12.5px Inter, sans-serif; color: var(--mute); border-top: 1px solid var(--line); padding-top: 14px; margin-top: 32px; }
.af .af-r { display: flex; align-items: center; gap: 22px; }
.af .af-bot a { color: var(--mute); text-decoration: none; cursor: pointer; }
.af .af-tg { position: relative; width: 58px; height: 32px; border-radius: 999px; background: var(--pill); border: 1px solid rgba(0,0,0,.05); padding: 0; flex: none; }
.af.af-dark .af-tg { border-color: rgba(255,255,255,.08); }
.af .af-knob { will-change: transform; position: absolute; top: 2px; left: 2px; width: 26px; height: 26px; border-radius: 50%; background: var(--knob); display: grid; place-items: center;
  transition: transform .55s cubic-bezier(.34,1.3,.5,1), background-color .8s ease; }
.af.af-dark .af-knob { transform: translateX(26px); }
.af .af-knob svg { grid-area: 1 / 1; width: 15px; height: 15px; fill: none; stroke: var(--icon); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
  transition: opacity .35s ease, transform .55s cubic-bezier(.34,1.3,.5,1); }
.af .af-moon { opacity: 0; transform: rotate(-90deg) scale(.5); }
.af.af-dark .af-sun { opacity: 0; transform: rotate(90deg) scale(.5); }
.af.af-dark .af-moon { opacity: 1; transform: none; }
.af .af-tg:hover .af-knob { filter: brightness(1.03); }
.af .af-tg:focus-visible { outline: 2px solid var(--af-accent); outline-offset: 2px; }
.af .af-mark { position: relative; margin: 6px -44px 0; }
.af .af-mark canvas { display: block; width: 100%; touch-action: pan-y; }
.af .af-pb { position: absolute; left: 0; right: 0; bottom: 0; height: 40%; pointer-events: none; }
.af .af-pb div { position: absolute; inset: 0; }
.af .af-pb div:nth-child(1) { backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px); mask: linear-gradient(transparent 0%, #000 25%, #000 50%, transparent 75%); -webkit-mask: linear-gradient(transparent 0%, #000 25%, #000 50%, transparent 75%); }
.af .af-pb div:nth-child(2) { backdrop-filter: blur(2.5px); -webkit-backdrop-filter: blur(2.5px); mask: linear-gradient(transparent 25%, #000 50%, #000 75%, transparent 100%); -webkit-mask: linear-gradient(transparent 25%, #000 50%, #000 75%, transparent 100%); }
.af .af-pb div:nth-child(3) { backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); mask: linear-gradient(transparent 50%, #000 75%); -webkit-mask: linear-gradient(transparent 50%, #000 75%); }
.af .af-pb div:nth-child(4) { backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); mask: linear-gradient(transparent 70%, #000 100%); -webkit-mask: linear-gradient(transparent 70%, #000 100%); }
@media (max-width: 760px) {
  .af { padding: 16px 10px 20px; }
  .af .af-foot { padding: 28px 22px 0; border-radius: 22px; }
  .af .af-top { grid-template-columns: 1fr 1fr; gap: 26px; }
  .af .af-brand { grid-column: 1 / -1; }
  .af .af-bot { flex-direction: column; align-items: flex-start; }
  .af .af-r { gap: 16px; flex-wrap: wrap; }
  .af .af-mark { margin: 6px -22px 0; }
}
@media (prefers-reduced-motion: reduce) { .af .af-knob, .af .af-knob svg { transition: none; } }
`;
