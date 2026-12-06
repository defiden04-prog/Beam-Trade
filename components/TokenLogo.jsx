'use client';

import { useEffect, useState } from 'react';

const PALETTE = {
  BTC: ['#f7931a', '#fff'],
  ETH: ['#627eea', '#fff'],
  ETH_RH: ['#00c805', '#062b06'],
  WETH: ['#627eea', '#fff'],
  SOL: ['#141414', '#14f195'],
  BNB: ['#f3ba2f', '#141414'],
  USDC: ['#2775ca', '#fff'],
  USDT: ['#26a17b', '#fff'],
  XMR: ['#ff6600', '#fff'],
  ZEC: ['#ecb244', '#141414'],
  ROSE: ['#0092f6', '#fff'],
  SCRT: ['#1b1b1b', '#fff'],
  ARRR: ['#bb9645', '#141414'],
  FIRO: ['#9b1c2e', '#fff'],
  QRL: ['#1d2951', '#4aa7ff'],
  CELL: ['#4f46e5', '#fff'],
  ABEL: ['#0f766e', '#fff'],
  MCM: ['#7c3aed', '#fff'],
  XEL: ['#0284c7', '#fff'],
  NVDAx: ['#76b900', '#0b1400'],
  AAPLx: ['#111111', '#fff'],
  TSLAx: ['#cc0000', '#fff'],
  MSFTx: ['#00a4ef', '#fff'],
  AMZNx: ['#ff9900', '#141414'],
  GOOGLx: ['#4285f4', '#fff'],
  METAx: ['#0668e1', '#fff'],
  SPYx: ['#0e0d0c', '#f1f0ee'],
  MRV: ['#c2410c', '#fff'],
};

const clientLogoCache = new Map();
const clientInflight = new Map();

async function fetchAutoLogo(symbol, address, chain) {
  const key = `${symbol}:${address || ''}:${chain || ''}`;
  if (clientLogoCache.has(key)) return clientLogoCache.get(key);
  if (clientInflight.has(key)) return clientInflight.get(key);

  const work = (async () => {
    try {
      const qs = new URLSearchParams({ symbol });
      if (address) qs.set('address', address);
      if (chain) qs.set('chain', chain);
      const res = await fetch(`/api/token-logo?${qs.toString()}`, { cache: 'force-cache' });
      if (!res.ok) return null;
      const json = await res.json();
      const url = json?.logo || null;
      clientLogoCache.set(key, url);
      return url;
    } catch {
      return null;
    } finally {
      clientInflight.delete(key);
    }
  })();

  clientInflight.set(key, work);
  return work;
}

function pickColors(symbol = '') {
  if (PALETTE[symbol]) return PALETTE[symbol];
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) hash = (hash * 31 + symbol.charCodeAt(i)) >>> 0;
  const hues = [18, 210, 152, 262, 340, 38, 192];
  const h = hues[hash % hues.length];
  return [`hsl(${h} 72% 42%)`, '#ffffff'];
}

export default function TokenLogo({
  src,
  symbol = 'TK',
  address = '',
  chain = '',
  size = 34,
  radius = 10,
  className = '',
}) {
  const [failed, setFailed] = useState(false);
  const [autoSrc, setAutoSrc] = useState(null);

  useEffect(() => {
    setFailed(false);
    setAutoSrc(null);
  }, [src, symbol]);

  useEffect(() => {
    if ((src && !failed) || !symbol) return;
    let cancelled = false;
    fetchAutoLogo(symbol, address, chain).then((url) => {
      if (!cancelled && url && url !== src) {
        setAutoSrc(url);
        setFailed(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [src, failed, symbol, address, chain]);

  const clean = String(symbol || 'TK').replace(/_(RH|MAIN|ARB)$/, '');
  const label = clean.slice(0, 3).toUpperCase();
  const [bg, fg] = pickColors(symbol);
  const resolvedSrc = !failed ? (src || autoSrc) : autoSrc;

  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={symbol}
        width={size}
        height={size}
        className={className}
        onError={() => {
          if (resolvedSrc === src && autoSrc) {
            setFailed(true);
          } else if (resolvedSrc === src) {
            setFailed(true);
          } else {
            setAutoSrc(null);
            setFailed(true);
          }
        }}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          objectFit: 'cover',
          flexShrink: 0,
          display: 'block',
          background: bg,
        }}
      />
    );
  }

  return (
    <span
      className={className}
      aria-label={symbol}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: bg,
        color: fg,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--mono)',
        fontSize: Math.max(9, Math.round(size * 0.31)),
        fontWeight: 700,
        letterSpacing: '-0.02em',
        flexShrink: 0,
        border: '1px solid rgba(14,13,12,0.1)',
      }}
    >
      {label}
    </span>
  );
}
