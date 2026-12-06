// Server-side CoinGecko Pro API v3 client with TTL cache & in-flight deduplication.

const CG_BASE = process.env.COINGECKO_API_BASE || 'https://pro-api.coingecko.com/api/v3';
const CG_KEY = process.env.COINGECKO_API_KEY || '';

const cache = new Map();
const inflight = new Map();

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  if (cache.size > 150) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
}

async function cgFetch(path, timeoutMs = 8000) {
  if (!CG_KEY) throw new Error('COINGECKO_API_KEY is not configured');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${CG_BASE}${path}`, {
      headers: {
        'x-cg-pro-api-key': CG_KEY,
        Accept: 'application/json',
      },
      signal: ctrl.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`CoinGecko HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function mapCoinMarketRow(c, categoryLabel = 'Crypto') {
  const spark = Array.isArray(c.sparkline_in_7d?.price) ? c.sparkline_in_7d.price : [];
  // Downsample 168 hourly points to 24 points for crisp lightweight SVG sparklines
  const step = Math.max(1, Math.floor(spark.length / 24));
  const sampled = spark.filter((_, idx) => idx % step === 0);

  return {
    id: `cg-${c.id}`,
    cgId: c.id,
    rank: c.market_cap_rank || null,
    symbol: String(c.symbol || '').toUpperCase(),
    name: c.name || c.symbol,
    category: categoryLabel,
    chain: categoryLabel,
    logo: c.image || null,
    priceUsd: Number(c.current_price || 0),
    change1h: Number(c.price_change_percentage_1h_in_currency ?? 0),
    changePct: Number(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h ?? 0),
    change7d: Number(c.price_change_percentage_7d_in_currency ?? 0),
    volume24hUsd: Number(c.total_volume || 0),
    marketCapUsd: Number(c.market_cap || 0),
    circulatingSupply: Number(c.circulating_supply || 0),
    sparkline: sampled,
    live: true,
    source: 'coingecko',
    href: `/swap?from=ETH&to=USDC`,
  };
}

export async function getCoinGeckoGlobal() {
  const key = 'cg:global';
  const cached = getCached(key);
  if (cached) return cached;
  if (inflight.has(key)) return inflight.get(key);

  const work = (async () => {
    try {
      const json = await cgFetch('/global');
      const d = json?.data || {};
      const out = {
        totalMarketCapUsd: Number(d.total_market_cap?.usd || 0),
        marketCapChange24h: Number(d.market_cap_change_percentage_24h_usd || 0),
        totalVolume24hUsd: Number(d.total_volume?.usd || 0),
        btcDominance: Number(d.market_cap_percentage?.btc || 0),
        ethDominance: Number(d.market_cap_percentage?.eth || 0),
        activeCoins: Number(d.active_cryptocurrencies || 0),
        markets: Number(d.markets || 0),
      };
      setCached(key, out, 60_000);
      return out;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}

export async function getCoinGeckoTrending() {
  const key = 'cg:trending';
  const cached = getCached(key);
  if (cached) return cached;
  if (inflight.has(key)) return inflight.get(key);

  const work = (async () => {
    try {
      const json = await cgFetch('/search/trending');
      const coins = (json?.coins || []).slice(0, 8).map((entry) => {
        const item = entry?.item || {};
        return {
          id: item.id,
          symbol: String(item.symbol || '').toUpperCase(),
          name: item.name,
          rank: item.market_cap_rank || null,
          logo: item.small || item.thumb || null,
          priceUsd: Number(item.data?.price || 0),
          changePct: Number(item.data?.price_change_percentage_24h?.usd || 0),
          sparklineSvg: item.data?.sparkline || null,
        };
      });
      setCached(key, coins, 60_000);
      return coins;
    } catch {
      return [];
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}

export async function getCoinGeckoMarkets({ category = '', ids = '', perPage = 250, page = 1, label = 'Crypto' } = {}) {
  const key = `cg:markets:${category}:${ids}:${perPage}:${page}`;
  const cached = getCached(key);
  if (cached) return cached;
  if (inflight.has(key)) return inflight.get(key);

  const work = (async () => {
    try {
      const qs = new URLSearchParams({
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: String(perPage),
        page: String(page),
        sparkline: 'true',
        price_change_percentage: '1h,24h,7d',
      });
      if (category) qs.set('category', category);
      if (ids) qs.set('ids', ids);
      const rows = await cgFetch(`/coins/markets?${qs.toString()}`, 12000);
      if (!Array.isArray(rows)) return [];
      const mapped = rows.map((r) => mapCoinMarketRow(r, label));
      setCached(key, mapped, 15_000);
      return mapped;
    } catch {
      return [];
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}

export async function getCoinGeckoCategories() {
  const key = 'cg:categories';
  const cached = getCached(key);
  if (cached) return cached;
  if (inflight.has(key)) return inflight.get(key);

  const work = (async () => {
    try {
      const rows = await cgFetch('/coins/categories?order=market_cap_desc');
      if (!Array.isArray(rows)) return [];
      const mapped = rows
        .filter((c) => c?.id && c?.name && Number(c.market_cap || 0) > 0)
        .map((c) => ({
          id: c.id,
          name: c.name,
          marketCapUsd: Number(c.market_cap || 0),
          change24h: Number(c.market_cap_change_24h || 0),
          volume24hUsd: Number(c.volume_24h || 0),
          top3Logos: Array.isArray(c.top_3_coins) ? c.top_3_coins.slice(0, 3) : [],
        }));
      setCached(key, mapped, 300_000);
      return mapped;
    } catch {
      return [];
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}

export const COINGECKO_CATEGORY_MAP = {
  RWA: { category: 'real-world-assets-rwa', label: 'RWA' },
  'Privacy Blockchain': { category: 'privacy-coins', label: 'Privacy Blockchain' },
  'Binance Launchpool': { category: 'binance-launchpool', label: 'Binance Launchpool' },
  'Layer 2 (L2)': { category: 'layer-2', label: 'Layer 2 (L2)' },
  'Quantum Resist': {
    ids: 'quantum-resistant-ledger,cellframe,abelian,mochimo,xelis',
    label: 'Quantum Resist',
  },
};

export async function searchCoinGeckoLogo(symbol) {
  const clean = String(symbol || '')
    .replace(/_(RH|MAIN|ARB|BASE|SOL|BSC)$/i, '')
    .trim();
  if (!clean) return null;

  const key = `cg:logo:${clean.toUpperCase()}`;
  const cached = getCached(key);
  if (cached !== null) return cached || null;
  if (inflight.has(key)) return inflight.get(key);

  const work = (async () => {
    try {
      const json = await cgFetch(`/search?query=${encodeURIComponent(clean)}`, 6000);
      const coins = Array.isArray(json?.coins) ? json.coins : [];
      const exact =
        coins.find((c) => String(c.symbol || '').toUpperCase() === clean.toUpperCase()) || coins[0];
      const logo = exact?.large || exact?.thumb || null;
      setCached(key, logo || '', 3_600_000);
      return logo;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}
