// Server-side Naos Trade API client with in-memory TTL cache + in-flight dedupe.
// Keeps routes super fast while enforcing the 1% (100 bps) Beam platform fee.

import { FEE_WALLETS, PLATFORM_FEE_BPS, STOCKS, findAsset } from './assets';

const NAOS_BASE = process.env.NAOS_API_BASE || 'https://api.naos.trade';
const NAOS_KEY = process.env.NAOS_API_KEY || '';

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
  if (cache.size > 300) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
}

async function naosFetch(path, { method = 'GET', body, timeoutMs = 9000 } = {}) {
  if (!NAOS_KEY) {
    throw new Error('NAOS_API_KEY is not configured');
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${NAOS_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${NAOS_KEY}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
      cache: 'no-store',
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

function toBaseUnits(amountStr, decimals) {
  const [whole = '0', frac = ''] = String(amountStr).split('.');
  const padded = (frac + '0'.repeat(decimals)).slice(0, decimals);
  const raw = `${whole.replace(/^0+/, '') || '0'}${padded}`.replace(/^0+/, '') || '0';
  return raw;
}

function fromBaseUnits(rawStr, decimals) {
  const s = String(rawStr || '0').replace(/^0+/, '') || '0';
  if (s === '0') return 0;
  if (decimals === 0) return Number(s);
  const padded = s.padStart(decimals + 1, '0');
  const intPart = padded.slice(0, -decimals);
  const fracPart = padded.slice(-decimals).slice(0, 8);
  return Number(`${intPart}.${fracPart}`);
}

export async function getNaosStocks() {
  const cacheKey = 'naos:stocks:v1';
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);

  const work = (async () => {
    const started = Date.now();
    const WSOL = 'So11111111111111111111111111111111111111112';
    const uniqueAddresses = [...new Set([WSOL, ...STOCKS.map((s) => s.address)])];
    const qs = new URLSearchParams({
      tokens: uniqueAddresses.join(','),
      chain: 'SOL',
      extended: 'true',
    });

    try {
      const { ok, data } = await naosFetch(`/api/v1/token-infos-simple?${qs.toString()}`, {
        timeoutMs: 9000,
      });
      if (!ok || !data?.success || !Array.isArray(data.results)) {
        throw new Error(data?.error || 'Naos screener returned non-success');
      }

      const byAddr = new Map();
      for (const r of data.results) {
        if (r?.token) byAddr.set(r.token, r);
      }

      const wsolEntry = byAddr.get(WSOL);
      const solMarketCap = Number(wsolEntry?.poolInfo?.marketCap || 0);
      const solSupply = Number(wsolEntry?.tokenInfo?.token?.totalSupply || 0);
      const solPriceUsd = solMarketCap > 0 && solSupply > 0 ? solMarketCap / solSupply : 185;

      const items = STOCKS.map((s) => {
        const row = byAddr.get(s.address);
        const token = row?.tokenInfo?.token;
        const pool = row?.poolInfo;
        const activity = row?.activity;

        const supply = Number(token?.totalSupply || 0);
        const marketCap = Number(pool?.marketCap || 0);
        const liquidity = Number(pool?.liquidity || 0);
        const priceNative = Number(pool?.priceNative || 0);

        let priceUsd = s.priceUsd;
        if (row?.success && marketCap > 0 && supply > 0) {
          priceUsd = marketCap / supply;
        } else if (row?.success && priceNative > 0 && solPriceUsd > 0) {
          priceUsd = priceNative * solPriceUsd;
        }

        const change24h =
          activity?.priceChange24h !== null && activity?.priceChange24h !== undefined
            ? Number(activity.priceChange24h)
            : s.changePct;

        return {
          symbol: s.symbol,
          ticker: s.ticker,
          name: token?.name || s.name,
          sector: s.sector,
          chain: s.chain,
          address: s.address,
          decimals: token?.decimals ?? s.decimals,
          logo: token?.logo || token?.logoFallback || null,
          priceUsd: Math.round(priceUsd * 100) / 100,
          changePct: Math.round(change24h * 100) / 100,
          liquidityUsd: Math.round(liquidity),
          marketCapUsd: Math.round(marketCap),
          volume24hUsd: activity?.volume24h ? Math.round(Number(activity.volume24h)) : null,
          venue: pool?.typeInfo?.name || 'Raydium',
          venueLogo: pool?.typeInfo?.logo || null,
          poolAddress: pool?.address || null,
          live: Boolean(row?.success),
        };
      });

      const payload = {
        success: true,
        source: 'naos',
        chain: 'SOL',
        latencyMs: Date.now() - started,
        updatedAt: new Date().toISOString(),
        stocks: items,
      };
      setCached(cacheKey, payload, 15_000);
      return payload;
    } catch (err) {
      const fallback = {
        success: true,
        source: 'fallback',
        error: err.message,
        chain: 'SOL',
        latencyMs: Date.now() - started,
        updatedAt: new Date().toISOString(),
        stocks: STOCKS.map((s) => ({
          ...s,
          liquidityUsd: 500000,
          marketCapUsd: 50000000,
          volume24hUsd: null,
          venue: 'Raydium',
          live: false,
        })),
      };
      setCached(cacheKey, fallback, 5_000);
      return fallback;
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, work);
  return work;
}

export async function getNaosTokenInfo({ token, chain }) {
  if (!token) return { success: false, error: 'token is required' };
  const cacheKey = `naos:token:${chain || 'auto'}:${token}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };

  const qs = new URLSearchParams({ token, extended: 'true' });
  if (chain) qs.set('chain', chain);

  try {
    const { ok, data } = await naosFetch(`/api/v1/token-info?${qs.toString()}`, { timeoutMs: 7000 });
    if (!ok || !data?.success) {
      return { success: false, error: data?.error || 'Token not found' };
    }
    const t = data.tokenInfo?.token || {};
    const p = data.poolInfo || {};
    const act = data.activity || {};
    const supply = Number(t.totalSupply || 0);
    const mcap = Number(p.marketCap || 0);
    const priceUsd = mcap > 0 && supply > 0 ? mcap / supply : 0;
    const out = {
      success: true,
      token: {
        address: t.address || token,
        symbol: t.symbol || 'TOKEN',
        name: t.name || t.symbol || 'Custom Token',
        decimals: Number(t.decimals ?? 18),
        chain: data.tokenInfo?.chain || chain || 'BASE',
        logo: t.logo || t.logoFallback || null,
        priceUsd: Math.round(priceUsd * 1e8) / 1e8,
        liquidityUsd: Math.round(Number(p.liquidity || 0)),
        marketCapUsd: Math.round(mcap),
        volume24hUsd: act.volume24h !== null && act.volume24h !== undefined ? Math.round(Number(act.volume24h)) : null,
        volume30dUsd: act.volume30d !== null && act.volume30d !== undefined ? Math.round(Number(act.volume30d)) : null,
        priceChange24h: act.priceChange24h !== null && act.priceChange24h !== undefined ? Math.round(Number(act.priceChange24h) * 100) / 100 : null,
        venue: p.typeInfo?.name || null,
        factory: p.factoryInfo?.name || null,
        liquidityLocked: data.misc?.liquidityLocked ?? null,
        buyTax: Number(data.misc?.buyTax || 0),
        sellTax: Number(data.misc?.sellTax || 0),
        kind: 'token',
      },
    };
    setCached(cacheKey, out, 30_000);
    return out;
  } catch (err) {
    return { success: false, error: err.message || 'Lookup failed' };
  }
}

export async function getNaosBalance({ wallet, token, chain }) {
  if (!wallet || !token || !chain) {
    return { success: false, error: 'wallet, token, and chain are required' };
  }
  const cacheKey = `naos:bal:${chain}:${wallet}:${token}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const qs = new URLSearchParams({
    wallet,
    token,
    chains: JSON.stringify([chain]),
  });

  try {
    const { ok, data } = await naosFetch(`/api/v1/balance?${qs.toString()}`, { timeoutMs: 6000 });
    if (!ok || !data?.success) {
      return { success: false, error: data?.error || 'Balance lookup failed' };
    }
    setCached(cacheKey, data, 10_000);
    return data;
  } catch (err) {
    return { success: false, error: err.message || 'Balance lookup failed' };
  }
}

function resolvePair(fromAsset, toAsset, overrideChain) {
  const canUseBase =
    (fromAsset.chain === 'BASE' || fromAsset.baseAddress) &&
    (toAsset.chain === 'BASE' || toAsset.baseAddress) &&
    (fromAsset.chain === 'BASE' || toAsset.chain === 'BASE');
  const chain =
    overrideChain ||
    (fromAsset.chain === toAsset.chain ? fromAsset.chain : canUseBase ? 'BASE' : null);
  if (!chain) return null;

  if (chain === 'SOL') {
    return {
      chain: 'SOL',
      tokenIn: fromAsset.address,
      tokenOut: toAsset.address,
      decimalsIn: fromAsset.decimals,
      decimalsOut: toAsset.decimals,
      defaultTrader: '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1',
    };
  }

  const inAddr = chain === 'BASE' ? (fromAsset.baseAddress || fromAsset.address) : fromAsset.address;
  const outAddr = chain === 'BASE' ? (toAsset.baseAddress || toAsset.address) : toAsset.address;
  if (!inAddr || !outAddr) return null;

  return {
    chain,
    tokenIn: inAddr,
    tokenOut: outAddr,
    decimalsIn: fromAsset.decimals,
    decimalsOut: toAsset.decimals,
    defaultTrader: '0x000000000000000000000000000000000000dEaD',
  };
}

export async function getNaosQuote({
  from,
  to,
  amount,
  slippageBps = 50,
  trader,
  fast = true,
  chain: overrideChain,
  tokenIn: rawTokenIn,
  tokenOut: rawTokenOut,
  decimalsIn: rawDecIn,
  decimalsOut: rawDecOut,
}) {
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return { success: false, errors: ['Amount must be > 0'] };
  }

  let pair = null;
  let fromAsset = findAsset(from);
  let toAsset = findAsset(to);

  if (rawTokenIn && rawTokenOut && overrideChain) {
    pair = {
      chain: overrideChain,
      tokenIn: rawTokenIn,
      tokenOut: rawTokenOut,
      decimalsIn: Number(rawDecIn ?? (overrideChain === 'SOL' ? 6 : 18)),
      decimalsOut: Number(rawDecOut ?? (overrideChain === 'SOL' ? 6 : 18)),
      defaultTrader:
        overrideChain === 'SOL'
          ? '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1'
          : '0x000000000000000000000000000000000000dEaD',
    };
    fromAsset = fromAsset || { symbol: from || 'SELL', kind: 'token', priceUsd: 0, chain: overrideChain };
    toAsset = toAsset || { symbol: to || 'BUY', kind: 'token', priceUsd: 0, chain: overrideChain };
  } else {
    if (!fromAsset || !toAsset) {
      return { success: false, errors: ['Unknown asset'] };
    }
    if (fromAsset.symbol === toAsset.symbol) {
      return { success: false, errors: ['Sell and Buy assets must differ'] };
    }
    pair = resolvePair(fromAsset, toAsset, overrideChain);
    if (!pair) {
      return {
        success: false,
        errors: [`Cross-chain pair (${fromAsset.chain} → ${toAsset.chain}) requires same-chain assets`],
      };
    }
  }

  const effectiveTrader = trader || pair.defaultTrader;
  const integrator = pair.chain === 'SOL' ? FEE_WALLETS.SOL : FEE_WALLETS.EVM;
  const cacheKey = `naos:quote:${pair.chain}:${pair.tokenIn}:${pair.tokenOut}:${numAmount}:${slippageBps}:${fast}:${effectiveTrader}:${integrator}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);

  const work = (async () => {
    const started = Date.now();
    const rawAmount = toBaseUnits(String(numAmount), pair.decimalsIn);
    const qs = new URLSearchParams({
      tokenIn: pair.tokenIn,
      tokenOut: pair.tokenOut,
      amount: rawAmount,
      slippage: String(Math.max(1, Math.min(10000, Number(slippageBps) || 50))),
      trader: effectiveTrader,
      chain: pair.chain,
      fast: fast ? 'true' : 'false',
      integrator,
      fee: String(PLATFORM_FEE_BPS),
    });

    try {
      const { ok, data } = await naosFetch(`/api/v2/quote?${qs.toString()}`, {
        timeoutMs: 9000,
      });

      if (!ok || !data?.success || !data?.stats?.amountOut) {
        throw new Error(data?.error || 'No route returned by Naos');
      }

      // Naos stats.amountOut already reflects on-chain deduction of the 1% integrator fee
      const netOut = fromBaseUnits(data.stats.amountOut, pair.decimalsOut);
      const feeRate = PLATFORM_FEE_BPS / 10000; // 1.00%
      const grossOut = Math.round((netOut / (1 - feeRate)) * 1e8) / 1e8;
      const feeAmountOut = Math.round((grossOut - netOut) * 1e8) / 1e8;
      const minReceived = data.stats.amountOutMin
        ? fromBaseUnits(data.stats.amountOutMin, pair.decimalsOut)
        : Math.round(netOut * (1 - (Number(slippageBps) || 50) / 10000) * 1e8) / 1e8;
      const rate = numAmount > 0 ? Math.round((netOut / numAmount) * 1e8) / 1e8 : 0;

      const valueInUsd = Number(data.stats.valueAmountInUsd || numAmount * (fromAsset.priceUsd || 0));
      const feeUsd = Math.round(valueInUsd * feeRate * 100) / 100;

      const venues = Array.isArray(data.path)
        ? data.path
            .map((p) => p?.venue?.name || p?.step?.poolType)
            .filter((v) => v && v !== 'NATIVE_WRAP')
        : [];

      const payload = {
        success: true,
        source: 'naos',
        executable: Boolean(data.transaction?.trade),
        chain: pair.chain,
        routingMode: data.stats.routingMode || (fast ? 'fast' : 'best'),
        latencyMs: Date.now() - started,
        from: {
          symbol: fromAsset.symbol,
          kind: fromAsset.kind,
          amount: String(numAmount),
          usd: Math.round(valueInUsd * 100) / 100,
        },
        to: {
          symbol: toAsset.symbol,
          kind: toAsset.kind,
          amount: String(netOut),
        },
        grossAmountOut: String(grossOut),
        feeBps: PLATFORM_FEE_BPS,
        feeRecipient: integrator,
        feeAmountOut: String(feeAmountOut),
        feeUsd,
        rate,
        inverseRate: rate > 0 ? Math.round((1 / rate) * 1e8) / 1e8 : 0,
        priceImpactBps: Math.round(Number(data.stats.priceImpact || 0) * 100),
        slippageBps: Number(slippageBps) || 50,
        minReceived: String(minReceived),
        networkFeeUsd: Number(data.stats.txCostUsd || 0.01),
        buyTax: Number(data.stats.buyTax || 0),
        sellTax: Number(data.stats.sellTax || 0),
        venues: [...new Set(venues)],
        routeLabel: venues.length ? venues.join(' → ') : 'Naos Universal Router',
        router: data.router || null,
        quoteId: data.transaction?.quoteId || null,
        expiresAt: data.transaction?.expiresAt || null,
        transaction: data.transaction || null,
      };

      setCached(cacheKey, payload, 5_000);
      return payload;
    } catch (err) {
      return {
        success: false,
        source: 'naos',
        latencyMs: Date.now() - started,
        errors: [err.message || 'Naos quote failed'],
      };
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, work);
  return work;
}

export async function getNaosVolumeStats() {
  const cacheKey = 'naos:stats:volume';
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);

  const work = (async () => {
    try {
      const { ok, data } = await naosFetch('/api/v1/stats/volume', { timeoutMs: 7000 });
      if (!ok || !data?.success) {
        throw new Error(data?.error || 'Volume stats unavailable');
      }
      setCached(cacheKey, data, 5_000);
      return data;
    } catch (err) {
      return { success: false, error: err.message, volume24hUsd: 0, trades24h: 0, latestTrades: [] };
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, work);
  return work;
}

export async function getNaosCandles({ token, chain, interval = '15m' }) {
  if (!token) return { success: false, error: 'token is required', data: [] };
  const cacheKey = `naos:candles:${chain || 'auto'}:${token}:${interval}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };

  const qs = new URLSearchParams({ token, interval });
  if (chain) qs.set('chain', chain);

  try {
    const { ok, data } = await naosFetch(`/api/v1/candles?${qs.toString()}`, { timeoutMs: 8000 });
    if (!ok || !data?.success || !Array.isArray(data.data)) {
      return { success: false, error: data?.error || 'No candles available', data: [] };
    }
    const payload = {
      success: true,
      interval,
      data: data.data.slice(-60),
    };
    setCached(cacheKey, payload, 15_000);
    return payload;
  } catch (err) {
    return { success: false, error: err.message || 'Candles failed', data: [] };
  }
}

export async function executeNaosSwap({
  trade,
  chain,
  quoteId,
  mev = true,
  simulation = true,
  approve,
  extra,
}) {
  const body = {
    trade,
    chain,
    quoteId,
    mev: Boolean(mev),
    simulation: Boolean(simulation),
    ...(approve ? { approve } : {}),
    ...(extra ? { extra } : {}),
  };
  const { ok, status, data } = await naosFetch('/api/v2/execute', {
    method: 'POST',
    body,
    timeoutMs: 30000,
  });
  return { ok, status, data };
}

const NATIVE_WRAPPED = {
  SOL: { address: 'So11111111111111111111111111111111111111112', fallbackUsd: 185 },
  ETH: { address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', fallbackUsd: 2975 },
  BASE: { address: '0x4200000000000000000000000000000000000006', fallbackUsd: 2975 },
  ARB: { address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', fallbackUsd: 2975 },
  BSC: { address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', fallbackUsd: 642 },
};

export async function enrichCatalogWithNaos(items = [], cacheTag = 'default') {
  if (!Array.isArray(items) || items.length === 0) return [];
  const cacheKey = `naos:enrich:${cacheTag}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);

  const work = (async () => {
    const byChain = new Map();
    for (const item of items) {
      if (!item?.address || !item?.chain) continue;
      const chain = item.chain.toUpperCase();
      if (!byChain.has(chain)) byChain.set(chain, []);
      byChain.get(chain).push(item.address);
    }

    const chainResults = new Map();
    const chainNativeUsd = new Map();

    await Promise.all(
      [...byChain.entries()].map(async ([chain, addrs]) => {
        if (chain === 'ROBINHOOD') {
          await Promise.all(
            [...new Set(addrs)].map(async (addr) => {
              const info = await getNaosTokenInfo({ token: addr, chain: 'ROBINHOOD' });
              if (info?.success && info.token) {
                chainResults.set(`${chain}:${addr.toLowerCase()}`, {
                  success: true,
                  fromTokenInfo: info.token,
                });
              }
            })
          );
          return;
        }

        const nativeCfg = NATIVE_WRAPPED[chain];
        const unique = [...new Set([...(nativeCfg ? [nativeCfg.address] : []), ...addrs])];
        try {
          const qs = new URLSearchParams({
            tokens: unique.slice(0, 30).join(','),
            chain,
            extended: 'true',
          });
          const { ok, data } = await naosFetch(`/api/v1/token-infos-simple?${qs.toString()}`, {
            timeoutMs: 6500,
          });
          if (!ok || !data?.success || !Array.isArray(data.results)) return;
          for (const r of data.results) {
            if (r?.token) {
              chainResults.set(`${chain}:${r.token.toLowerCase()}`, r);
            }
          }
          if (nativeCfg) {
            const nat = chainResults.get(`${chain}:${nativeCfg.address.toLowerCase()}`);
            const natMcap = Number(nat?.poolInfo?.marketCap || 0);
            const natSupply = Number(nat?.tokenInfo?.token?.totalSupply || 0);
            const natUsd = natMcap > 0 && natSupply > 0 ? natMcap / natSupply : nativeCfg.fallbackUsd;
            chainNativeUsd.set(chain, natUsd);
          }
        } catch {
          // Graceful fallback to static catalog values if a chain times out
        }
      })
    );

    const enriched = items.map((item) => {
      if (!item?.address || !item?.chain) return item;
      const chain = item.chain.toUpperCase();
      const row = chainResults.get(`${chain}:${item.address.toLowerCase()}`);
      if (!row?.success) return item;

      if (row.fromTokenInfo) {
        const t = row.fromTokenInfo;
        return {
          ...item,
          logo: t.logo || item.logo || null,
          priceUsd: t.priceUsd > 0 ? t.priceUsd : item.priceUsd,
          changePct: t.priceChange24h ?? item.changePct,
          liquidityUsd: t.liquidityUsd || item.liquidityUsd,
          marketCapUsd: t.marketCapUsd || item.marketCapUsd,
          volume24hUsd: t.volume24hUsd ?? item.volume24hUsd,
          venue: t.venue || item.venue,
          live: true,
        };
      }

      const token = row.tokenInfo?.token;
      const pool = row.poolInfo;
      const activity = row.activity;
      const supply = Number(token?.totalSupply || 0);
      const marketCap = Number(pool?.marketCap || 0);
      const liquidity = Number(pool?.liquidity || 0);
      const priceNative = Number(pool?.priceNative || 0);
      const nativeUsd = chainNativeUsd.get(chain) || 0;

      let priceUsd = Number(item.priceUsd || 0);
      if (marketCap > 0 && supply > 0) {
        priceUsd = marketCap / supply;
      } else if (priceNative > 0 && nativeUsd > 0) {
        priceUsd = priceNative * nativeUsd;
      }

      const roundedPrice =
        priceUsd >= 1 ? Math.round(priceUsd * 100) / 100 : Math.round(priceUsd * 1e6) / 1e6;

      return {
        ...item,
        logo: token?.logo || token?.logoFallback || item.logo || null,
        priceUsd: roundedPrice > 0 ? roundedPrice : item.priceUsd,
        changePct:
          activity?.priceChange24h !== null && activity?.priceChange24h !== undefined
            ? Math.round(Number(activity.priceChange24h) * 100) / 100
            : item.changePct,
        liquidityUsd: liquidity > 0 ? Math.round(liquidity) : item.liquidityUsd,
        marketCapUsd: marketCap > 0 ? Math.round(marketCap) : item.marketCapUsd,
        volume24hUsd:
          activity?.volume24h !== null && activity?.volume24h !== undefined
            ? Math.round(Number(activity.volume24h))
            : item.volume24hUsd,
        venue: pool?.typeInfo?.name || item.venue,
        live: true,
      };
    });

    setCached(cacheKey, enriched, 15_000);
    return enriched;
  })().finally(() => {
    inflight.delete(cacheKey);
  });

  inflight.set(cacheKey, work);
  return work;
}
