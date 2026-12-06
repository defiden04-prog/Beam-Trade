'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { HOLDINGS, computePortfolio, findAsset, fmtNum, fmtUsd, chainTag } from '@/lib/assets';

const ALLOC_COLORS = ['#0e0d0c', '#c2410c', '#565553', '#3f7d4a', '#b5842a', '#8a8984', '#2b2a28', '#a8a7a2'];
const RAMP_CURRENCIES = { ETH: 'eth', WETH: 'eth', USDC: 'usdc', USDT: 'usdt' };

function signedUsd(n) {
  return `${n >= 0 ? '+' : '-'}${fmtUsd(Math.abs(n))}`;
}
function signedPct(n) {
  return `${n >= 0 ? '+' : ''}${Number(n).toFixed(2)}%`;
}

export default function PortfolioClient() {
  const data = useMemo(() => computePortfolio(HOLDINGS), []);
  const [wallet, setWallet] = useState('0x4f2a…9c1e');
  const [ramp, setRamp] = useState(null);

  const { holdings, totals, allocation } = data;
  const totalPctByIdx = new Map(allocation.map((a, i) => [a.symbol, i]));

  function openRamp(asset, mode) {
    setRamp({ asset, mode });
  }

  return (
    <div className="app-light">
      <div className="app-main">
        <div className="page-head">
          <div>
            <h1 className="page-title">Portfolio</h1>
            <p className="page-sub">
              Tokenized equities and stablecoins in one book — marked to live catalog prices with
              deterministic cost basis and P/L.
            </p>
          </div>
          <div className="pf-head-actions">
            <span className="pf-pill"><span className="dot" />Synced</span>
            <Link href="/swap" className="pf-pill" style={{ color: 'var(--foreground)' }}>Trade</Link>
          </div>
        </div>

        <div className="pf-hero-grid">
          <div className="pf-cell">
            <div className="k">Portfolio value</div>
            <div className="v">{fmtUsd(totals.valueUsd)}</div>
          </div>
          <div className="pf-cell">
            <div className="k">Total return</div>
            <div className={`v ${totals.plUsd >= 0 ? 'up' : 'down'}`}>{signedUsd(totals.plUsd)}</div>
            <div className="k" style={{ marginTop: 6 }}>{signedPct(totals.plPct)}</div>
          </div>
          <div className="pf-cell">
            <div className="k">Cost basis</div>
            <div className="v">{fmtUsd(totals.costUsd)}</div>
          </div>
          <div className="pf-cell">
            <div className="k">Positions</div>
            <div className="v">{holdings.length}</div>
          </div>
        </div>

        <section className="pf-card">
          <div className="pf-card-head">
            <h2>Allocation</h2>
            <span>By marked value</span>
          </div>
          <div className="alloc-bar">
            {allocation.map((a) => (
              <div
                key={a.symbol}
                className="alloc-seg"
                style={{ width: `${a.weightPct}%`, background: ALLOC_COLORS[totalPctByIdx.get(a.symbol) % ALLOC_COLORS.length] }}
                title={`${a.symbol} ${a.weightPct}%`}
              />
            ))}
          </div>
          <div className="alloc-legend">
            {allocation.map((a) => (
              <div key={a.symbol} className="al">
                <span className="sw" style={{ background: ALLOC_COLORS[totalPctByIdx.get(a.symbol) % ALLOC_COLORS.length] }} />
                {a.symbol} · {a.weightPct}%
              </div>
            ))}
          </div>
        </section>

        <section className="pf-card">
          <div className="pf-card-head">
            <h2>Holdings</h2>
            <span>{holdings.length} positions · marked catalog prices</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Avg cost</th>
                  <th>Mark</th>
                  <th>Value</th>
                  <th>P/L</th>
                  <th>P/L %</th>
                  <th>Weight</th>
                  <th>Ramp</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const idx = totalPctByIdx.get(h.symbol) ?? 0;
                  const weight = allocation.find((a) => a.symbol === h.symbol)?.weightPct ?? 0;
                  const canRamp = Boolean(RAMP_CURRENCIES[h.symbol]);
                  return (
                    <tr key={h.symbol}>
                      <td><span className="gpu">{h.symbol}</span></td>
                      <td><span className={`tag-${h.kind === 'stock' ? 'catalog' : 'confirmed'}`}>{h.kind.toUpperCase()}</span></td>
                      <td>{fmtNum(h.quantity, 6)}</td>
                      <td>{fmtUsd(h.avgCostUsd)}</td>
                      <td>{fmtUsd(h.markUsd)}</td>
                      <td><span className="rate">{fmtUsd(h.valueUsd)}</span></td>
                      <td className={h.plUsd >= 0 ? 'pl-pos' : 'pl-neg'}>{signedUsd(h.plUsd)}</td>
                      <td className={h.plPct >= 0 ? 'pl-pos' : 'pl-neg'}>{signedPct(h.plPct)}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: ALLOC_COLORS[idx % ALLOC_COLORS.length] }} />
                          {weight}%
                        </span>
                      </td>
                      <td>
                        {canRamp ? (
                          <div className="ramp-row-btns">
                            <button type="button" className="ramp-mini buy" onClick={() => openRamp(h.symbol, 'buy')}>Buy</button>
                            <button type="button" className="ramp-mini sell" onClick={() => openRamp(h.symbol, 'sell')}>Sell</button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pf-card">
          <div className="pf-card-head">
            <h2>On / off-ramp</h2>
            <span className="mp-badge off">Not configured</span>
          </div>
          <div className="ramp-bar">
            <span className="ramp-title">Wallet</span>
            <input
              className="ramp-wallet"
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
              aria-label="Wallet address"
            />
            <button type="button" className="ramp-btn buy" onClick={() => openRamp('USDC', 'buy')}>Buy crypto</button>
            <button type="button" className="ramp-btn sell" onClick={() => openRamp('ETH', 'sell')}>Sell crypto</button>
          </div>
          <p className="ramp-help">
            Fiat ramps run through MoonPay. This Next.js build ships without provider keys, so the
            hosted widget is disabled until server-side credentials are configured.
          </p>
        </section>
      </div>

      <div
        className={`ramp-modal${ramp ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="MoonPay ramp"
        onClick={(e) => { if (e.target === e.currentTarget) setRamp(null); }}
      >
        {ramp && (
          <div className="ramp-modal-card">
            <h3>{ramp.mode === 'buy' ? 'Buy' : 'Sell'} {ramp.asset} with MoonPay</h3>
            <div className="rm-line"><span>Wallet</span><b>{wallet}</b></div>
            <div className="rm-line"><span>Asset</span><b>{ramp.asset} · {chainTag(findAsset(ramp.asset))}</b></div>
            <div className="rm-line"><span>Fiat currency</span><b>USD</b></div>
            <div className="rm-line"><span>Provider</span><b>MoonPay</b></div>
            <div className="rm-line"><span>Status</span><b>Not configured</b></div>
            <div className="notice warn" style={{ marginTop: 16 }}>
              <strong>Provider not wired.</strong> The hosted MoonPay widget needs server-side API
              keys and a signed URL endpoint. This demo build intentionally ships without them.
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, justifyContent: 'flex-end' }}>
              <button type="button" className="btn ghost ramp-btn" onClick={() => setRamp(null)}>Close</button>
              <Link href="/docs" className="btn solid ramp-btn">Integration docs</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
