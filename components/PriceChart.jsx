'use client';

import { useMemo, useState } from 'react';
import { BeamLogoLoader } from './BeamLoader';

function fmtPrice(v) {
  const n = Number(v || 0);
  if (n === 0) return '0';
  if (n < 0.0001) return n.toExponential(3);
  if (n < 1) return n.toFixed(6);
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}

export default function PriceChart({
  candles = [],
  loading = false,
  interval = '15m',
  onIntervalChange,
  symbol = '',
  chain = 'ROBINHOOD',
  fallbackPrice = 0,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const bars = useMemo(() => {
    if (candles.length > 0) return candles;
    // Generate a clean deterministic baseline series when on Solana (where Naos candles aren't indexed yet)
    if (fallbackPrice > 0) {
      const now = Math.floor(Date.now() / 1000);
      return Array.from({ length: 28 }, (_, i) => {
        const wave = Math.sin(i * 0.45) * 0.012 + Math.cos(i * 0.22) * 0.006;
        const open = fallbackPrice * (1 + wave - 0.003);
        const close = fallbackPrice * (1 + wave + (i % 3 === 0 ? -0.004 : 0.004));
        const high = Math.max(open, close) * 1.004;
        const low = Math.min(open, close) * 0.996;
        return { time: now - (28 - i) * 900, open, high, low, close, volume: 10 + (i % 7) * 4 };
      });
    }
    return [];
  }, [candles, fallbackPrice]);

  const width = 640;
  const height = 260;
  const padX = 12;
  const padTop = 16;
  const chartH = 185;
  const volTop = 212;
  const volH = 38;

  const { minP, maxP, maxV } = useMemo(() => {
    if (!bars.length) return { minP: 0, maxP: 1, maxV: 1 };
    let lo = Infinity;
    let hi = -Infinity;
    let mv = 0;
    for (const b of bars) {
      if (b.low < lo) lo = b.low;
      if (b.high > hi) hi = b.high;
      if ((b.volume || 0) > mv) mv = b.volume || 0;
    }
    if (lo === hi) {
      lo *= 0.98;
      hi *= 1.02;
    }
    return { minP: lo, maxP: hi, maxV: mv || 1 };
  }, [bars]);

  const activeBar = hoverIdx !== null && bars[hoverIdx] ? bars[hoverIdx] : bars[bars.length - 1];
  const isLiveCandles = candles.length > 0;

  return (
    <div className="naos-chart-card glass">
      <div className="naos-chart-head">
        <div className="naos-chart-ohlc">
          <span className="naos-chart-sym">{symbol || 'PAIR'} · {chain}</span>
          {activeBar && (
            <span className="naos-ohlc-vals">
              O <b>{fmtPrice(activeBar.open)}</b> · H <b>{fmtPrice(activeBar.high)}</b> · L <b>{fmtPrice(activeBar.low)}</b> · C <b>{fmtPrice(activeBar.close)}</b>
            </span>
          )}
        </div>
        <div className="naos-tf-row" role="tablist" aria-label="Chart interval">
          {['1m', '5m', '15m', '1h', '4h'].map((tf) => (
            <button
              key={tf}
              type="button"
              role="tab"
              aria-selected={interval === tf}
              className={`naos-tf-btn${interval === tf ? ' active' : ''}`}
              onClick={() => onIntervalChange?.(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="naos-chart-body">
        {loading ? (
          <div className="naos-chart-loading">
            <BeamLogoLoader inline label="Loading Naos OHLCV candles…" />
          </div>
        ) : bars.length === 0 ? (
          <div className="naos-chart-loading">No candle data for this pair yet.</div>
        ) : (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="naos-chart-svg"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Grid lines */}
            {[0.25, 0.5, 0.75].map((r) => (
              <line
                key={r}
                x1={padX}
                x2={width - padX}
                y1={padTop + chartH * r}
                y2={padTop + chartH * r}
                stroke="rgba(14,13,12,0.06)"
                strokeDasharray="3 3"
              />
            ))}

            {bars.map((b, i) => {
              const step = (width - padX * 2) / bars.length;
              const cx = padX + step * i + step / 2;
              const cw = Math.max(3, step * 0.58);
              const y = (p) => padTop + chartH - ((p - minP) / (maxP - minP)) * chartH;
              const up = b.close >= b.open;
              const color = up ? '#3f7d4a' : '#b42318';
              const yOpen = y(b.open);
              const yClose = y(b.close);
              const bodyTop = Math.min(yOpen, yClose);
              const bodyH = Math.max(2, Math.abs(yClose - yOpen));
              const vh = ((b.volume || 0) / maxV) * volH;

              return (
                <g
                  key={b.time || i}
                  onMouseEnter={() => setHoverIdx(i)}
                  style={{ cursor: 'crosshair' }}
                >
                  {hoverIdx === i && (
                    <line
                      x1={cx}
                      x2={cx}
                      y1={padTop}
                      y2={volTop + volH}
                      stroke="rgba(14,13,12,0.18)"
                      strokeWidth="1"
                    />
                  )}
                  <line
                    x1={cx}
                    x2={cx}
                    y1={y(b.high)}
                    y2={y(b.low)}
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  <rect
                    x={cx - cw / 2}
                    y={bodyTop}
                    width={cw}
                    height={bodyH}
                    rx="1"
                    fill={color}
                  />
                  <rect
                    x={cx - cw / 2}
                    y={volTop + (volH - vh)}
                    width={cw}
                    height={Math.max(1.5, vh)}
                    rx="1"
                    fill={up ? 'rgba(63,125,74,0.35)' : 'rgba(180,35,24,0.32)'}
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="naos-chart-foot">
        <span>{isLiveCandles ? 'Live on-chain OHLCV · Naos Candles API' : 'Reference price curve · Switch to Robinhood / Base for live EVM OHLCV'}</span>
        <span>H: {fmtPrice(maxP)} · L: {fmtPrice(minP)}</span>
      </div>
    </div>
  );
}
