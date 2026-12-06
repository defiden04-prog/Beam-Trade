'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { fmtUsd } from '@/lib/assets';
import { EXTRA_RWA_ASSETS, HYPERDEX_CATEGORIES, HYPERDEX_ISSUERS, HYPERDEX_SECTORS, HYPERDEX_TOP_TABS } from '@/lib/rwaCatalog';
import TokenLogo from '@/components/TokenLogo';
import { LivePriceCell, LivePriceTape } from '@/components/LivePriceTape';

function TopTabIcon({ id }) {
  if (id === 'All') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <rect x="3" y="13" width="4" height="7" rx="1" />
        <rect x="10" y="9" width="4" height="11" rx="1" />
        <rect x="17" y="11" width="4" height="9" rx="1" />
        <path d="M12 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" />
      </svg>
    );
  }
  if (id === 'Stocks') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    );
  }
  if (id === 'Commodities') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z" />
      </svg>
    );
  }
  if (id === 'ETFs') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M11 3a9 9 0 1 0 9 9h-9V3zm2 0v7h7a9 9 0 0 0-7-7z" />
      </svg>
    );
  }
  if (id === 'Issuers') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 20h20M12 3l9 5H3l9-5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M12 3l4.5 7.5h-9L12 3z" />
      <circle cx="7.5" cy="17.5" r="3.5" />
      <rect x="13.5" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function fmtCompactUsd(n) {
  const num = Number(n || 0);
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  if (num > 0 && num < 0.01) return `$${num.toFixed(6)}`;
  return fmtUsd(num);
}

export default function StocksClient({ initialData }) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sector, setSector] = useState('All Sectors');
  const [issuer, setIssuer] = useState('All issuers');
  const [issuerSearch, setIssuerSearch] = useState('');
  const [sortBy, setSortBy] = useState('marketCap');
  const [view, setView] = useState('grid');
  const [refreshing, setRefreshing] = useState(false);
  const [panelMode, setPanelMode] = useState('both');
  const [flashes, setFlashes] = useState({});
  const prevPricesRef = useRef(new Map());

  function recordStockFlashes(nextData) {
    const merged = [...(nextData?.stocks || []), ...(nextData?.extraAssets || [])];
    const nextFlashes = {};
    for (const s of merged) {
      if (!s?.symbol) continue;
      const nextP = Number(s.priceUsd || 0);
      const prevP = prevPricesRef.current.get(s.symbol);
      if (prevP !== undefined && nextP > 0 && prevP !== nextP) {
        nextFlashes[s.symbol] = nextP > prevP ? 'up' : 'down';
      }
      if (nextP > 0) prevPricesRef.current.set(s.symbol, nextP);
    }
    if (Object.keys(nextFlashes).length > 0) {
      setFlashes((prev) => ({ ...prev, ...nextFlashes }));
      setTimeout(() => {
        setFlashes((prev) => {
          const copy = { ...prev };
          for (const k of Object.keys(nextFlashes)) delete copy[k];
          return copy;
        });
      }, 1100);
    }
  }

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/stocks', { cache: 'no-store' });
        if (res.ok) {
          const next = await res.json();
          recordStockFlashes(next);
          setData(next);
        }
      } catch {
        // Silent retry
      }
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const liveStocks = data?.stocks || [];
  const extraRwa = data?.extraAssets || EXTRA_RWA_ASSETS;

  const allAssets = useMemo(() => {
    const mappedLive = liveStocks.map((s) => ({
      ...s,
      issuer: 'xStocks',
      category:
        s.sector === 'Index'
          ? 'ETFs and Index Funds'
          : s.sector === 'Commodities'
            ? 'Commodities'
            : 'Stocks',
    }));
    return [...mappedLive, ...extraRwa];
  }, [liveStocks, extraRwa]);

  const visibleIssuers = useMemo(() => {
    const q = issuerSearch.trim().toLowerCase();
    return HYPERDEX_ISSUERS.filter((iss) => !q || iss.label.toLowerCase().includes(q));
  }, [issuerSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAssets
      .filter((s) => category === 'All' || s.category === category)
      .filter((s) => sector === 'All Sectors' || (s.sector || 'Technology') === sector)
      .filter((s) => issuer === 'All issuers' || s.issuer === issuer)
      .filter(
        (s) =>
          !q ||
          s.symbol.toLowerCase().includes(q) ||
          (s.ticker && s.ticker.toLowerCase().includes(q)) ||
          s.name.toLowerCase().includes(q) ||
          s.issuer.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === 'price') return (b.priceUsd || 0) - (a.priceUsd || 0);
        if (sortBy === 'liquidity') return (b.liquidityUsd || 0) - (a.liquidityUsd || 0);
        if (sortBy === 'ticker') return a.symbol.localeCompare(b.symbol);
        return (b.marketCapUsd || 0) - (a.marketCapUsd || 0);
      });
  }, [allAssets, search, category, sector, issuer, sortBy]);

  const totals = useMemo(() => {
    const mcap = filtered.reduce((sum, s) => sum + (Number(s.marketCapUsd) || 0), 0);
    const liq = filtered.reduce((sum, s) => sum + (Number(s.liquidityUsd) || 0), 0);
    const liveCount = allAssets.filter((s) => s.live).length;
    return { mcap, liq, liveCount };
  }, [filtered, allAssets]);

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/stocks', { cache: 'no-store' });
      if (res.ok) {
        const next = await res.json();
        setData(next);
      }
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="app-light">
      <div className="app-main">
        <div className="page-head">
          <div>
            <h1 className="page-title">Tokenized Stocks &amp; RWA</h1>
            <p className="page-sub">
              HyperDex-style marketplace across 327 tokenized equities, ETFs, commodities, private
              credit, and treasuries — post-quantum cryptography with SHA-256 remaining unbreakable forever.
            </p>
          </div>
          <button
            type="button"
            className="pf-pill"
            onClick={refresh}
            disabled={refreshing}
            style={{ cursor: 'pointer' }}
          >
            <span className="dot" />
            {refreshing
              ? 'Refreshing…'
              : data?.source === 'naos'
                ? `Naos Live · ${data.latencyMs}ms`
                : 'Catalog'}
          </button>
        </div>

        <LivePriceTape
          items={allAssets.map((s) => ({
            ...s,
            href:
              s.chain === 'ROBINHOOD'
                ? `/swap?from=ETH_RH&to=${encodeURIComponent(s.symbol)}`
                : `/swap?from=USDC&to=${encodeURIComponent(s.symbol)}`,
          }))}
          flashes={flashes}
          formatPrice={fmtCompactUsd}
        />

        <section className="stocks-stats" aria-label="Market overview">
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">All Assets</div>
            <div className="stocks-stat-val">327</div>
            <div className="stocks-stat-sub">{totals.liveCount} live Naos feeds</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Filtered Market Cap</div>
            <div className="stocks-stat-val">{fmtCompactUsd(totals.mcap)}</div>
            <div className="stocks-stat-sub">{filtered.length} shown</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Pool Liquidity</div>
            <div className="stocks-stat-val">{fmtCompactUsd(totals.liq)}</div>
            <div className="stocks-stat-sub">Multi-chain DEXs</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Trade Fee</div>
            <div className="stocks-stat-val">1.00%</div>
            <div className="stocks-stat-sub">On-chain integrator</div>
          </div>
        </section>

        {/* HyperDex Asset Class Menu */}
        <section className="stocks-toolbar glass" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }} aria-label="Asset categories and issuers">
          {/* Top CoinGecko/HyperDex bar (Image 2) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', borderBottom: '1px solid rgba(15,23,42,0.08)', paddingBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {HYPERDEX_TOP_TABS.map((t, idx) => {
                const isCatActive = t.kind === 'category' && category === t.value && panelMode === 'both';
                const isPanelActive = t.kind === 'panel' && panelMode === t.value;
                const active = isCatActive || isPanelActive;
                return (
                  <div key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {idx === 4 && (
                      <span aria-hidden="true" style={{ width: 1, height: 18, background: 'rgba(15,23,42,0.14)', margin: '0 4px' }} />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (t.kind === 'category') {
                          setCategory(t.value);
                          setPanelMode('both');
                        } else {
                          setPanelMode((prev) => (prev === t.value ? 'both' : t.value));
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 13px',
                        borderRadius: 10,
                        border: active ? '1px solid rgba(22,163,74,0.28)' : '1px solid transparent',
                        background: active ? '#e9f9d8' : 'transparent',
                        color: active ? '#15803d' : 'var(--muted-foreground)',
                        fontWeight: active ? 700 : 600,
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                    >
                      <TopTabIcon id={t.id} />
                      {t.label}
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <select
                aria-label="Sort assets"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="stocks-chip"
                style={{ paddingRight: 16 }}
              >
                <option value="marketCap">Sort: Market Cap</option>
                <option value="liquidity">Sort: Liquidity</option>
                <option value="price">Sort: Price</option>
                <option value="ticker">Sort: Ticker</option>
              </select>
              <button type="button" className={`stocks-chip${view === 'grid' ? ' active' : ''}`} onClick={() => setView('grid')}>
                Cards
              </button>
              <button type="button" className={`stocks-chip${view === 'table' ? ' active' : ''}`} onClick={() => setView('table')}>
                Table
              </button>
            </div>
          </div>

          {/* Searchable Assets & Searchable Issuer Buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <label className="stocks-search" style={{ maxWidth: 280 }}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="Search asset or ticker…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search assets"
              />
            </label>
            <label className="stocks-search" style={{ maxWidth: 220 }}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="Filter issuer buttons…"
                value={issuerSearch}
                onChange={(e) => setIssuerSearch(e.target.value)}
                aria-label="Search issuers"
              />
            </label>
          </div>

          {/* Issuers with logos (Image 3) */}
          {(panelMode === 'both' || panelMode === 'issuers') && (
            <div className="stocks-chips" role="tablist" aria-label="Issuers">
              {visibleIssuers.map((iss) => (
                <button
                  key={iss.id}
                  type="button"
                  role="tab"
                  aria-selected={issuer === iss.id}
                  className={`stocks-chip${issuer === iss.id ? ' active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => setIssuer(iss.id)}
                >
                  {iss.logo && (
                    <img
                      src={iss.logo}
                      alt=""
                      width={16}
                      height={16}
                      style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                    />
                  )}
                  <span>{iss.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Category counts (Image 3) */}
          <div className="stocks-chips" role="tablist" aria-label="Asset classes">
            {HYPERDEX_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                className={`stocks-chip${category === c.id ? ' active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
                {c.count !== null && (
                  <span style={{ opacity: 0.7, fontFamily: 'var(--mono)', fontSize: 11, marginLeft: 4 }}>
                    {c.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Sectors */}
          {(panelMode === 'both' || panelMode === 'sectors') && (
            <div className="stocks-chips" role="tablist" aria-label="Sectors">
              {HYPERDEX_SECTORS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  role="tab"
                  aria-selected={sector === sec}
                  className={`stocks-chip${sector === sec ? ' active' : ''}`}
                  onClick={() => setSector(sec)}
                >
                  {sec}
                </button>
              ))}
            </div>
          )}
        </section>

        {view === 'grid' ? (
          <section className="hd-grid" aria-label="Tokenized assets grid">
            {filtered.length === 0 ? (
              <div className="glass" style={{ gridColumn: '1 / -1', padding: '40px 20px', textAlign: 'center', borderRadius: 22, color: 'var(--muted-foreground)' }}>
                No assets match your filter.
              </div>
            ) : (
              filtered.map((s) => {
                const pos = Number(s.changePct) >= 0;
                const tradeHref =
                  s.chain === 'ROBINHOOD'
                    ? `/swap?from=ETH_RH&to=${encodeURIComponent(s.symbol)}`
                    : s.chain === 'BASE'
                      ? `/swap?from=ETH&to=USDC`
                      : `/swap?from=USDC&to=${encodeURIComponent(s.symbol)}`;
                return (
                  <article key={`${s.issuer}-${s.symbol}`} className="hd-card glass">
                    <div className="hd-card-top">
                      <div className="stock-id">
                        <TokenLogo src={s.logo} symbol={s.symbol} size={38} radius={12} />
                        <div>
                          <div className="stock-sym">
                            <span>{s.symbol}</span>
                            <span className="stock-chain-pill">{s.chain}</span>
                          </div>
                          <div className="stock-name">{s.name}</div>
                        </div>
                      </div>
                      <span className="stock-sector-pill">{s.issuer}</span>
                    </div>

                    <div className="hd-card-stats">
                      <div className="naos-metric-item">
                        <span>Price</span>
                        <LivePriceCell
                          value={s.priceUsd}
                          formatted={fmtCompactUsd(s.priceUsd)}
                          flashDir={flashes[s.symbol]}
                        />
                      </div>
                      <div className="naos-metric-item">
                        <span>24h Change</span>
                        <b className={pos ? 'chg-pos' : 'chg-neg'}>
                          {pos ? '+' : ''}{Number(s.changePct || 0).toFixed(2)}%
                        </b>
                      </div>
                      <div className="naos-metric-item">
                        <span>Liquidity</span>
                        <b>{s.liquidityUsd ? fmtCompactUsd(s.liquidityUsd) : '—'}</b>
                      </div>
                      <div className="naos-metric-item">
                        <span>Market Cap</span>
                        <b>{s.marketCapUsd ? fmtCompactUsd(s.marketCapUsd) : '—'}</b>
                      </div>
                    </div>

                    <div className="hd-card-foot">
                      <span className="stock-name">{s.category}</span>
                      <Link href={tradeHref} className="stock-trade-btn">
                        Trade →
                      </Link>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        ) : (
          <section className="stocks-table-card glass" aria-label="Tokenized assets table">
            <div className="stocks-table-wrap">
              <table className="stocks-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Issuer</th>
                    <th>Category</th>
                    <th className="num">Price</th>
                    <th className="num">24h</th>
                    <th className="num">Liquidity</th>
                    <th className="num">Market Cap</th>
                    <th className="num">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const pos = Number(s.changePct) >= 0;
                    const tradeHref =
                      s.chain === 'ROBINHOOD'
                        ? `/swap?from=ETH_RH&to=${encodeURIComponent(s.symbol)}`
                        : s.chain === 'BASE'
                          ? `/swap?from=ETH&to=USDC`
                          : `/swap?from=USDC&to=${encodeURIComponent(s.symbol)}`;
                    return (
                      <tr key={`${s.issuer}-${s.symbol}`}>
                        <td>
                          <div className="stock-id">
                            <TokenLogo src={s.logo} symbol={s.symbol} size={34} radius={10} />
                            <div>
                              <div className="stock-sym">
                                <span>{s.symbol}</span>
                                <span className="stock-chain-pill">{s.chain}</span>
                              </div>
                              <div className="stock-name">{s.name}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="stock-sector-pill">{s.issuer}</span></td>
                        <td><span className="stock-sector-pill">{s.category}</span></td>
                        <td className="num">
                          <LivePriceCell
                            value={s.priceUsd}
                            formatted={fmtCompactUsd(s.priceUsd)}
                            flashDir={flashes[s.symbol]}
                          />
                        </td>
                        <td className={`num ${pos ? 'chg-pos' : 'chg-neg'}`}>{pos ? '+' : ''}{Number(s.changePct || 0).toFixed(2)}%</td>
                        <td className="num" style={{ fontFamily: 'var(--mono)' }}>{s.liquidityUsd ? fmtCompactUsd(s.liquidityUsd) : '—'}</td>
                        <td className="num" style={{ fontFamily: 'var(--mono)' }}>{s.marketCapUsd ? fmtCompactUsd(s.marketCapUsd) : '—'}</td>
                        <td className="num"><Link href={tradeHref} className="stock-trade-btn">Trade</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
