'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { fmtUsd } from '@/lib/assets';
import { MARKET_TOKENS, MARKET_TOP_TABS } from '@/lib/marketCatalog';
import TokenLogo from '@/components/TokenLogo';
import { LivePriceCell, LivePriceTape } from '@/components/LivePriceTape';

function fmtCompactUsd(n) {
  const num = Number(n || 0);
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  if (num > 0 && num < 0.01) return `$${num.toFixed(6)}`;
  return fmtUsd(num);
}

function getBuyHref(symbol, chain) {
  const sym = String(symbol || '').toUpperCase();
  if (chain === 'ROBINHOOD' || sym === 'MRV') {
    return `/swap?from=ETH_RH&to=${encodeURIComponent(sym)}`;
  }
  if (sym === 'USDC') {
    return `/swap?from=ETH&to=USDC`;
  }
  if (sym === 'ETH' || sym === 'WETH') {
    return `/swap?from=USDC&to=ETH`;
  }
  if (sym === 'SOL' || sym === 'WSOL') {
    return `/swap?from=USDC&to=SOL`;
  }
  return `/swap?from=USDC&to=${encodeURIComponent(sym)}`;
}

function PctCell({ val }) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return <span style={{ color: 'var(--muted-foreground)' }}>—</span>;
  }
  const num = Number(val);
  const pos = num >= 0;
  return (
    <span className={pos ? 'chg-pos' : 'chg-neg'} style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>
      {pos ? '▲ ' : '▼ '}
      {Math.abs(num).toFixed(2)}%
    </span>
  );
}

function Sparkline7d({ points = [], positive = true }) {
  if (!Array.isArray(points) || points.length < 2) {
    return <span style={{ color: 'var(--muted-foreground)', fontSize: 12 }}>—</span>;
  }
  const w = 112;
  const h = 32;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const d = points
    .map((p, idx) => {
      const x = (idx / (points.length - 1)) * w;
      const y = h - 3 - ((p - min) / span) * (h - 6);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const stroke = positive ? '#16a34a' : '#dc2626';
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ display: 'block', marginLeft: 'auto' }}>
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MarketTabIcon({ icon }) {
  if (icon === 'all') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <rect x="3" y="13" width="4" height="7" rx="1" />
        <rect x="10" y="9" width="4" height="11" rx="1" />
        <rect x="17" y="11" width="4" height="9" rx="1" />
        <path d="M12 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" />
      </svg>
    );
  }
  if (icon === 'highlights') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
      </svg>
    );
  }
  if (icon === 'stocks') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    );
  }
  if (icon === 'categories') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M12 3l4.5 7.5h-9L12 3z" />
        <circle cx="7.5" cy="17.5" r="3.5" />
        <rect x="13.5" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (icon === 'fire') {
    return <span aria-hidden="true" style={{ fontSize: 13, lineHeight: 1 }}>🔥</span>;
  }
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z" />
    </svg>
  );
}

const CG_LIVE_TABS = new Set(['RWA', 'Privacy Blockchain', 'Binance Launchpool', 'Layer 2 (L2)', 'Quantum Resist']);

export default function MarketClient({
  globalData = null,
  trendingCoins = [],
  initialCoins = [],
  initialCategories = [],
  stocks = [],
  extraTokens = [],
}) {
  const [category, setCategory] = useState('All');
  const [activeCgCat, setActiveCgCat] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [sortBy, setSortBy] = useState('marketCap');
  const [tabCoins, setTabCoins] = useState({ 'All:1': initialCoins });
  const [liveStocks, setLiveStocks] = useState(stocks);
  const [chainFilter, setChainFilter] = useState('All Chains');
  const [flashes, setFlashes] = useState({});
  const [loadingTab, setLoadingTab] = useState(false);
  const prevPricesRef = useRef(new Map());

  function recordPriceDiffs(rows) {
    const nextFlashes = {};
    for (const r of rows) {
      if (!r?.symbol) continue;
      const nextP = Number(r.priceUsd || 0);
      const prevP = prevPricesRef.current.get(r.symbol);
      if (prevP !== undefined && nextP > 0 && prevP !== nextP) {
        nextFlashes[r.symbol] = nextP > prevP ? 'up' : 'down';
      }
      if (nextP > 0) prevPricesRef.current.set(r.symbol, nextP);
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

  // Background live polling every 5s (Axiom-style live price popping & moving)
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const url = activeCgCat
          ? `/api/coingecko?categoryId=${encodeURIComponent(activeCgCat.id)}&categoryName=${encodeURIComponent(activeCgCat.name)}&page=${page}&perPage=250`
          : `/api/coingecko?tab=${encodeURIComponent(CG_LIVE_TABS.has(category) ? category : 'All')}&page=${page}&perPage=250`;
        const [cgRes, stRes] = await Promise.all([
          fetch(url, { cache: 'no-store' }),
          fetch('/api/stocks', { cache: 'no-store' }),
        ]);
        if (cgRes.ok) {
          const json = await cgRes.json();
          if (Array.isArray(json.coins) && json.coins.length > 0) {
            recordPriceDiffs(json.coins);
            const cacheKey = activeCgCat
              ? `cat:${activeCgCat.id}:${page}`
              : `${CG_LIVE_TABS.has(category) ? category : 'All'}:${page}`;
            setTabCoins((prev) => ({ ...prev, [cacheKey]: json.coins }));
          }
        }
        if (stRes.ok) {
          const stJson = await stRes.json();
          if (Array.isArray(stJson.stocks)) {
            recordPriceDiffs(stJson.stocks);
            setLiveStocks(stJson.stocks);
          }
        }
      } catch {
        // Silent background retry
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [category, activeCgCat, page]);

  async function loadPage(tabId, nextPage = 1, cgCat = null) {
    const cacheKey = cgCat ? `cat:${cgCat.id}:${nextPage}` : `${tabId}:${nextPage}`;
    if (tabCoins[cacheKey]) return;
    setLoadingTab(true);
    try {
      const url = cgCat
        ? `/api/coingecko?categoryId=${encodeURIComponent(cgCat.id)}&categoryName=${encodeURIComponent(cgCat.name)}&page=${nextPage}&perPage=250`
        : `/api/coingecko?tab=${encodeURIComponent(tabId)}&page=${nextPage}&perPage=250`;
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.coins) && json.coins.length > 0) {
          setTabCoins((prev) => ({ ...prev, [cacheKey]: json.coins }));
        }
      }
    } finally {
      setLoadingTab(false);
    }
  }

  async function selectTab(tabId) {
    setCategory(tabId);
    setActiveCgCat(null);
    setPage(1);
    if (tabId === 'All' || CG_LIVE_TABS.has(tabId)) {
      await loadPage(tabId, 1, null);
    }
  }

  async function selectCgCategory(catObj) {
    setCategory('Categories');
    setActiveCgCat(catObj);
    setPage(1);
    await loadPage('Categories', 1, catObj);
  }

  async function goToPage(nextPage) {
    if (nextPage < 1) return;
    setPage(nextPage);
    await loadPage(category, nextPage, activeCgCat);
  }

  async function refreshLive() {
    setLoadingTab(true);
    try {
      const url = activeCgCat
        ? `/api/coingecko?categoryId=${encodeURIComponent(activeCgCat.id)}&categoryName=${encodeURIComponent(activeCgCat.name)}&page=${page}&perPage=250`
        : `/api/coingecko?tab=${encodeURIComponent(CG_LIVE_TABS.has(category) ? category : 'All')}&page=${page}&perPage=250`;
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.coins) && json.coins.length > 0) {
          const cacheKey = activeCgCat ? `cat:${activeCgCat.id}:${page}` : `${CG_LIVE_TABS.has(category) ? category : 'All'}:${page}`;
          setTabCoins((prev) => ({ ...prev, [cacheKey]: json.coins }));
        }
      }
    } finally {
      setLoadingTab(false);
    }
  }

  const allRows = useMemo(() => {
    const pageKey = `All:${page}`;
    const cgBase = (tabCoins[pageKey] && tabCoins[pageKey].length > 0 ? tabCoins[pageKey] : tabCoins['All:1'] || MARKET_TOKENS).map((c) => ({
      ...c,
      id: c.id || `cg-${c.symbol}`,
      change1h: c.change1h ?? null,
      change7d: c.change7d ?? null,
      sparkline: c.sparkline || [],
      href: getBuyHref(c.symbol, c.chain),
    }));

    const stockRows = liveStocks.map((s, idx) => ({
      id: `stock-${s.symbol}`,
      rank: idx + 1,
      symbol: s.symbol,
      name: s.name,
      category: 'Stocks',
      chain: s.chain || 'SOL',
      logo: s.logo || null,
      priceUsd: Number(s.priceUsd || 0),
      change1h: null,
      changePct: Number(s.changePct || 0),
      change7d: null,
      volume24hUsd: s.volume24hUsd ? Number(s.volume24hUsd) : null,
      marketCapUsd: Number(s.marketCapUsd || 0),
      sparkline: [],
      live: Boolean(s.live),
      href: getBuyHref(s.symbol, s.chain),
    }));

    const extraRows = extraTokens.map((t) => ({
      id: `extra-${t.symbol}`,
      rank: null,
      symbol: t.symbol,
      name: t.name,
      category: 'Highlights',
      chain: t.chain || 'ROBINHOOD',
      logo: t.logo || null,
      priceUsd: Number(t.priceUsd || 0),
      change1h: null,
      changePct: Number(t.priceChange24h || 0),
      change7d: null,
      volume24hUsd: t.volume24hUsd ? Number(t.volume24hUsd) : null,
      marketCapUsd: Number(t.marketCapUsd || 0),
      sparkline: [],
      live: true,
      href: getBuyHref(t.symbol, t.chain),
    }));

    if (activeCgCat) {
      const catKey = `cat:${activeCgCat.id}:${page}`;
      const rows = tabCoins[catKey] || [];
      return rows.map((c) => ({ ...c, href: getBuyHref(c.symbol, c.chain) }));
    }

    if (CG_LIVE_TABS.has(category)) {
      const liveCat = tabCoins[`${category}:${page}`] || tabCoins[`${category}:1`];
      if (liveCat && liveCat.length > 0) {
        return liveCat.map((c) => ({ ...c, href: getBuyHref(c.symbol, c.chain) }));
      }
      return MARKET_TOKENS.filter((t) => t.category === category).map((t) => ({
        ...t,
        href: getBuyHref(t.symbol, t.chain),
      }));
    }

    if (category === 'Stocks') return stockRows;
    if (category === 'Highlights') {
      const trendingIds = new Set(trendingCoins.map((t) => t.symbol));
      const matched = cgBase.filter((c) => trendingIds.has(c.symbol));
      return [...extraRows, ...(matched.length > 0 ? matched : cgBase.slice(0, 20))];
    }
    if (category === 'Categories') {
      return [...cgBase, ...stockRows];
    }

    return page === 1 ? [...cgBase, ...extraRows, ...stockRows] : cgBase;
  }, [tabCoins, liveStocks, extraTokens, category, activeCgCat, page, trendingCoins]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows
      .filter((r) => {
        if (chainFilter === 'All Chains') return true;
        return String(r.chain || '').toUpperCase() === chainFilter;
      })
      .filter(
        (r) =>
          !q ||
          r.symbol.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          (r.category && r.category.toLowerCase().includes(q)) ||
          (r.chain && r.chain.toLowerCase().includes(q))
      )
      .sort((a, b) => {
        if (sortBy === 'price') return (b.priceUsd || 0) - (a.priceUsd || 0);
        if (sortBy === 'volume') return (b.volume24hUsd || 0) - (a.volume24hUsd || 0);
        if (sortBy === 'change24h') return (b.changePct || 0) - (a.changePct || 0);
        if (sortBy === 'change7d') return (b.change7d || 0) - (a.change7d || 0);
        return (b.marketCapUsd || 0) - (a.marketCapUsd || 0);
      });
  }, [allRows, chainFilter, search, sortBy]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return (initialCategories || []).filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [initialCategories, catSearch]);

  const topGainers = useMemo(() => {
    const base = tabCoins['All:1'] && tabCoins['All:1'].length > 0 ? tabCoins['All:1'] : MARKET_TOKENS;
    return [...base]
      .filter((c) => Number.isFinite(Number(c.changePct)))
      .sort((a, b) => Number(b.changePct) - Number(a.changePct))
      .slice(0, 4);
  }, [tabCoins]);

  const globalMcapPos = Number(globalData?.marketCapChange24h || 0) >= 0;

  return (
    <div className="app-light">
      <div className="app-main">
        <div className="page-head">
          <div>
            <h1 className="page-title">Cryptocurrency Prices by Market Cap</h1>
            <p className="page-sub">
              {globalData?.totalMarketCapUsd
                ? `Global crypto market cap is ${fmtCompactUsd(globalData.totalMarketCapUsd)}, a ${Math.abs(globalData.marketCapChange24h).toFixed(2)}% ${globalMcapPos ? 'increase' : 'decrease'} over 24h · BTC Dominance ${globalData.btcDominance.toFixed(1)}% · ${initialCategories.length} categories.`
                : 'Live CoinGecko Pro & Naos Trade multi-chain market screener.'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="pf-pill"
              onClick={refreshLive}
              disabled={loadingTab}
              style={{ cursor: 'pointer' }}
            >
              <span className="dot" />
              {loadingTab ? 'Syncing…' : 'CoinGecko Pro · Live'}
            </button>
            <Link href="/swap" className="al-connect">
              Open Swap →
            </Link>
          </div>
        </div>

        {/* Moving Axiom-style Live Pulse Tape */}
        <LivePriceTape items={allRows} flashes={flashes} formatPrice={fmtCompactUsd} />

        {/* CoinGecko-style 3-column Highlights Grid */}
        <section
          aria-label="Global market highlights"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="stocks-stat-card glass" style={{ flex: 1 }}>
              <div className="stocks-stat-label">Market Cap</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span className="stocks-stat-val">
                  {globalData?.totalMarketCapUsd ? fmtCompactUsd(globalData.totalMarketCapUsd) : 'Live'}
                </span>
                {globalData && <PctCell val={globalData.marketCapChange24h} />}
              </div>
              <div className="stocks-stat-sub">
                {globalData?.activeCoins ? `${globalData.activeCoins.toLocaleString()} coins · ${globalData.markets.toLocaleString()} markets` : 'CoinGecko Global'}
              </div>
            </div>
            <div className="stocks-stat-card glass" style={{ flex: 1 }}>
              <div className="stocks-stat-label">24h Trading Volume</div>
              <div className="stocks-stat-val">
                {globalData?.totalVolume24hUsd ? fmtCompactUsd(globalData.totalVolume24hUsd) : 'Live'}
              </div>
              <div className="stocks-stat-sub">
                {globalData?.btcDominance ? `BTC ${globalData.btcDominance.toFixed(1)}% · ETH ${globalData.ethDominance.toFixed(1)}%` : 'Spot & on-chain'}
              </div>
            </div>
          </div>

          {/* Trending with direct Buy button */}
          <div className="stocks-stat-card glass" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stocks-stat-label" style={{ margin: 0 }}>🔥 Trending</span>
              <span style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>24h</span>
            </div>
            {(trendingCoins || []).slice(0, 4).map((t) => (
              <div
                key={t.id || t.symbol}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '2px 0' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <TokenLogo src={t.logo} symbol={t.symbol} size={22} radius={99} />
                  <span style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.name}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--mono)' }}>
                  <span>{t.priceUsd ? fmtCompactUsd(t.priceUsd) : '—'}</span>
                  <PctCell val={t.changePct} />
                  <Link href={getBuyHref(t.symbol)} className="stock-trade-btn" style={{ padding: '2px 8px', fontSize: 11 }}>
                    Buy
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Top Gainers with direct Buy button */}
          <div className="stocks-stat-card glass" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stocks-stat-label" style={{ margin: 0 }}>🚀 Top Gainers</span>
              <span style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>24h</span>
            </div>
            {topGainers.map((g) => (
              <div
                key={g.id || g.symbol}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '2px 0' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <TokenLogo src={g.logo} symbol={g.symbol} size={22} radius={99} />
                  <span style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {g.name}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--mono)' }}>
                  <span>{fmtCompactUsd(g.priceUsd)}</span>
                  <PctCell val={g.changePct} />
                  <Link href={getBuyHref(g.symbol, g.chain)} className="stock-trade-btn" style={{ padding: '2px 8px', fontSize: 11 }}>
                    Buy
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CoinGecko Category Toolbar */}
        <section className="stocks-toolbar glass" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }} aria-label="Filter markets">
          <div className="stocks-chips" role="tablist" aria-label="Market categories" style={{ borderBottom: '1px solid rgba(15,23,42,0.08)', paddingBottom: 10 }}>
            {MARKET_TOP_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(tab.id)}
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
                  <MarketTabIcon icon={tab.icon} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <label className="stocks-search" style={{ maxWidth: 320 }}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="Search coin, ticker, or category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search markets"
              />
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {['All Chains', 'SOL', 'ROBINHOOD', 'CRYPTO'].map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className={`stocks-chip${chainFilter === ch ? ' active' : ''}`}
                  onClick={() => setChainFilter(ch)}
                >
                  {ch}
                </button>
              ))}
              {activeCgCat && (
                <button
                  type="button"
                  className="stocks-chip active"
                  onClick={() => selectTab('All')}
                >
                  {activeCgCat.name} ×
                </button>
              )}
              <select
                aria-label="Sort markets"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="stocks-chip"
                style={{ paddingRight: 16 }}
              >
                <option value="marketCap">Sort: Market Cap</option>
                <option value="volume">Sort: 24h Volume</option>
                <option value="change24h">Sort: 24h Gainers</option>
                <option value="change7d">Sort: 7d Gainers</option>
                <option value="price">Sort: Price</option>
              </select>
            </div>
          </div>

          {/* All CoinGecko Categories Drawer when Categories tab is active */}
          {category === 'Categories' && (
            <div style={{ borderTop: '1px solid rgba(15,23,42,0.08)', paddingTop: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted-foreground)' }}>
                  ALL COINGECKO CATEGORIES ({filteredCategories.length})
                </span>
                <input
                  type="search"
                  placeholder="Filter categories…"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  className="stocks-chip"
                  style={{ minWidth: 200, textAlign: 'left', cursor: 'text' }}
                  aria-label="Filter categories"
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 168, overflowY: 'auto', paddingBottom: 4 }}>
                {filteredCategories.slice(0, 60).map((cat) => {
                  const isSel = activeCgCat?.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`stocks-chip${isSel ? ' active' : ''}`}
                      onClick={() => selectCgCategory(cat)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      {cat.top3Logos?.[0] && (
                        <img src={cat.top3Logos[0]} alt="" width={14} height={14} style={{ borderRadius: '50%' }} />
                      )}
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* CoinGecko Screener Table */}
        <section className="stocks-table-card glass" aria-label="Market screener table">
          <div className="stocks-table-wrap">
            <table className="stocks-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Coin</th>
                  <th className="num">Price</th>
                  <th className="num">1h</th>
                  <th className="num">24h</th>
                  <th className="num">7d</th>
                  <th className="num">24h Volume</th>
                  <th className="num">Market Cap</th>
                  <th className="num">Last 7 Days</th>
                  <th className="num">Buy</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, idx) => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted-foreground)' }}>
                      {r.rank || (page - 1) * 250 + idx + 1}
                    </td>
                    <td>
                      <div className="stock-id">
                        <TokenLogo src={r.logo} symbol={r.symbol} size={32} radius={99} />
                        <div>
                          <div className="stock-sym">
                            <span>{r.name}</span>
                            <span className="stock-chain-pill">{r.symbol}</span>
                          </div>
                          <div className="stock-name">{r.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="num">
                      <LivePriceCell
                        value={r.priceUsd}
                        formatted={fmtCompactUsd(r.priceUsd)}
                        flashDir={flashes[r.symbol]}
                      />
                    </td>
                    <td className="num">
                      <PctCell val={r.change1h} />
                    </td>
                    <td className="num">
                      <PctCell val={r.changePct} />
                    </td>
                    <td className="num">
                      <PctCell val={r.change7d} />
                    </td>
                    <td className="num" style={{ fontFamily: 'var(--mono)' }}>
                      {r.volume24hUsd ? fmtCompactUsd(r.volume24hUsd) : '—'}
                    </td>
                    <td className="num" style={{ fontFamily: 'var(--mono)' }}>
                      {r.marketCapUsd ? fmtCompactUsd(r.marketCapUsd) : '—'}
                    </td>
                    <td className="num">
                      <Sparkline7d
                        points={r.sparkline}
                        positive={Number(r.change7d ?? r.changePct ?? 0) >= 0}
                      />
                    </td>
                    <td className="num">
                      <Link href={r.href || getBuyHref(r.symbol, r.chain)} className="stock-trade-btn">
                        Buy →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination (250 coins/page up to Page 12 = 3,000 coins) */}
          {(category === 'All' || activeCgCat || CG_LIVE_TABS.has(category)) && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid rgba(15,23,42,0.08)', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--muted-foreground)', fontFamily: 'var(--mono)' }}>
                Page {page} of 12 · Showing {filtered.length} assets (2,900+ indexed)
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="stocks-chip"
                  disabled={page <= 1 || loadingTab}
                  onClick={() => goToPage(page - 1)}
                >
                  ← Prev
                </button>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`stocks-chip${page === p ? ' active' : ''}`}
                    disabled={loadingTab}
                    onClick={() => goToPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="stocks-chip"
                  disabled={page >= 12 || loadingTab}
                  onClick={() => goToPage(page + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
