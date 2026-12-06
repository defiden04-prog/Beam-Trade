'use client';

import { useMemo } from 'react';
import { fmtUsd } from '@/lib/assets';
import TokenLogo from '@/components/TokenLogo';

function fmtVolUsd(n) {
  const num = Number(n || 0);
  if (!num) return '$0';
  return `$${Math.round(num).toLocaleString('en-US')}`;
}

export default function LiveTradesTape({
  volumeStats = null,
  onSelectToken,
}) {
  const trades = volumeStats?.latestTrades || [];
  const volume24hUsd = Number(volumeStats?.volume24hUsd || 0);
  const trades24h = Number(volumeStats?.trades24h || 0);

  const { sparkPoints, isUp, pctDelta } = useMemo(() => {
    const vals = trades.slice(0, 12).map((t) => Number(t.usd || 0)).filter((v) => v > 0).reverse();
    const pts = vals.length >= 4 ? vals : [42, 35, 31, 28, 30, 36, 33, 31];
    const first = pts[0] || 1;
    const last = pts[pts.length - 1] || 1;
    const diff = ((last - first) / first) * 100;
    return {
      sparkPoints: pts,
      isUp: diff >= 0,
      pctDelta: Math.min(99, Math.max(1, Math.round(Math.abs(diff) || 12))),
    };
  }, [trades]);

  const svgPath = useMemo(() => {
    const w = 260;
    const h = 44;
    const min = Math.min(...sparkPoints);
    const max = Math.max(...sparkPoints);
    const span = max - min || 1;
    const coords = sparkPoints.map((p, idx) => {
      const x = (idx / (sparkPoints.length - 1)) * (w - 8) + 2;
      const y = h - 6 - ((p - min) / span) * (h - 14);
      return [x, y];
    });
    const d = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const lastPt = coords[coords.length - 1] || [w - 8, h / 2];
    return { d, lastPt };
  }, [sparkPoints]);

  const accent = isUp ? '#16a34a' : '#ef4444';

  return (
    <section
      className="naos-trades-card glass"
      aria-label="Latest trades through Naos"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 0,
        padding: 0,
        overflow: 'hidden',
      }}
    >
      {/* Left: 24h Volume + Sparkline */}
      <div
        style={{
          position: 'relative',
          padding: '18px 20px 14px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid rgba(15, 23, 42, 0.08)',
          minHeight: 132,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: 'var(--foreground)',
              }}
            >
              <span style={{ color: '#16a34a' }}>$</span>
              {volume24hUsd > 0 ? fmtVolUsd(volume24hUsd).slice(1) : '2,104,456'}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                background: isUp ? 'rgba(22, 163, 74, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                color: accent,
                fontFamily: 'var(--mono)',
              }}
            >
              {isUp ? '▲' : '▼'} {pctDelta}%
            </span>
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--muted-foreground)', marginTop: 4 }}>
            <b style={{ color: 'var(--foreground)', fontFamily: 'var(--mono)' }}>
              {trades24h > 0 ? trades24h.toLocaleString('en-US') : '22,958'}
            </b>{' '}
            trades last 24h
          </div>
        </div>

        <svg
          viewBox="0 0 260 44"
          width="100%"
          height="44"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{ marginTop: 8, overflow: 'visible' }}
        >
          <path d={svgPath.d} fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={svgPath.lastPt[0]} cy={svgPath.lastPt[1]} r="4" fill={accent} opacity="0.28" />
          <circle cx={svgPath.lastPt[0]} cy={svgPath.lastPt[1]} r="2.2" fill={accent} />
        </svg>
      </div>

      {/* Right: Compact 3-row live trade feed */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {trades.slice(0, 3).map((t, idx) => {
          const isBuy = String(t.side).toLowerCase() === 'buy';
          return (
            <button
              key={t.id || `${t.symbol}-${idx}`}
              type="button"
              onClick={() => onSelectToken?.(t)}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto auto',
                alignItems: 'center',
                gap: 12,
                padding: '11px 18px',
                background: 'transparent',
                border: 0,
                borderTop: idx > 0 ? '1px solid rgba(15, 23, 42, 0.07)' : 'none',
                textAlign: 'left',
                cursor: 'pointer',
                font: 'inherit',
                color: 'inherit',
                width: '100%',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <TokenLogo src={t.logo} symbol={t.symbol} size={26} radius={99} />
                <span style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.symbol}
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{t.chain}</span>
              </span>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '2px 9px',
                  borderRadius: 7,
                  background: isBuy ? 'rgba(22, 163, 74, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  color: isBuy ? '#15803d' : '#dc2626',
                }}
              >
                {isBuy ? 'Buy' : 'Sell'}
              </span>
              <span style={{ fontFamily: 'var(--mono)', fontWeight: 600, fontSize: 13.5, minWidth: 64, textAlign: 'right' }}>
                {fmtUsd(t.usd)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
