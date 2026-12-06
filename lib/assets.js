// Tokenized asset catalog + Naos contract addresses + deterministic fallback math.

export const STOCKS = [
  {
    symbol: 'NVDAx',
    ticker: 'NVDA',
    name: 'NVIDIA Corp.',
    sector: 'Semiconductors',
    chain: 'SOL',
    decimals: 8,
    address: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',
    priceUsd: 138.07,
    changePct: 0.5,
  },
  {
    symbol: 'AAPLx',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    chain: 'SOL',
    decimals: 8,
    address: 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp',
    priceUsd: 231.42,
    changePct: -0.38,
  },
  {
    symbol: 'TSLAx',
    ticker: 'TSLA',
    name: 'Tesla Inc.',
    sector: 'Automotive',
    chain: 'SOL',
    decimals: 8,
    address: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',
    priceUsd: 252.31,
    changePct: 1.24,
  },
  {
    symbol: 'MSFTx',
    ticker: 'MSFT',
    name: 'Microsoft Corp.',
    sector: 'Technology',
    chain: 'SOL',
    decimals: 8,
    address: 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ',
    priceUsd: 428.15,
    changePct: -2.07,
  },
  {
    symbol: 'AMZNx',
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    sector: 'Consumer',
    chain: 'SOL',
    decimals: 8,
    address: 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg',
    priceUsd: 197.93,
    changePct: 0.82,
  },
  {
    symbol: 'GOOGLx',
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Technology',
    chain: 'SOL',
    decimals: 8,
    address: 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN',
    priceUsd: 175.98,
    changePct: -0.04,
  },
  {
    symbol: 'METAx',
    ticker: 'META',
    name: 'Meta Platforms',
    sector: 'Technology',
    chain: 'SOL',
    decimals: 8,
    address: 'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu',
    priceUsd: 583.12,
    changePct: 1.5,
  },
  {
    symbol: 'SPYx',
    ticker: 'SPY',
    name: 'SPDR S&P 500 ETF',
    sector: 'Index',
    chain: 'SOL',
    decimals: 8,
    address: 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W',
    priceUsd: 596.22,
    changePct: 0.31,
  },
  {
    symbol: 'QQQx',
    ticker: 'QQQ',
    name: 'Invesco QQQ ETF',
    sector: 'Index',
    chain: 'SOL',
    decimals: 8,
    address: 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ',
    priceUsd: 486.12,
    changePct: 1.13,
  },
  {
    symbol: 'NFLXx',
    ticker: 'NFLX',
    name: 'Netflix Inc.',
    sector: 'Media',
    chain: 'SOL',
    decimals: 8,
    address: 'XsEH7wWfJJu2ZT3UCFeVfALnVA6CP5ur7Ee11KmzVpL',
    priceUsd: 892.4,
    changePct: -0.32,
  },
  {
    symbol: 'PLTRx',
    ticker: 'PLTR',
    name: 'Palantir Technologies',
    sector: 'Software',
    chain: 'SOL',
    decimals: 8,
    address: 'XsoBhf7x21c4vQ4q8F4s3xB8mZ4k2v8vQ7x5w4x3x2x1',
    priceUsd: 66.81,
    changePct: 5.53,
  },
  {
    symbol: 'GLDx',
    ticker: 'GLD',
    name: 'SPDR Gold Shares',
    sector: 'Commodities',
    chain: 'SOL',
    decimals: 8,
    address: 'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re',
    priceUsd: 248.9,
    changePct: 0.64,
  },
].map((s) => ({ ...s, kind: 'stock' }));

export const TOKENS = [
  {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    priceUsd: 1.0,
    chain: 'SOL',
    logo: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png',
    address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    baseAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    decimals: 9,
    priceUsd: 185.0,
    chain: 'SOL',
    logo: 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
    address: 'So11111111111111111111111111111111111111112',
  },
  {
    symbol: 'ETH',
    name: 'Ether (Base)',
    decimals: 18,
    priceUsd: 2975.4,
    chain: 'BASE',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    address: '0x0000000000000000000000000000000000000000',
  },
  {
    symbol: 'ETH_RH',
    name: 'Ether (Robinhood)',
    decimals: 18,
    priceUsd: 2975.4,
    chain: 'ROBINHOOD',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    address: '0x0000000000000000000000000000000000000000',
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether (Base)',
    decimals: 18,
    priceUsd: 2975.4,
    chain: 'BASE',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    address: '0x4200000000000000000000000000000000000006',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD (Base)',
    decimals: 6,
    priceUsd: 1.0,
    chain: 'BASE',
    logo: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
    address: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
  },
  {
    symbol: 'MRV',
    name: 'Minerva (Robinhood)',
    decimals: 18,
    priceUsd: 0.00013,
    chain: 'ROBINHOOD',
    logo: 'https://serialized.cloud/token/e21c1ca3-4b72-4ee1-ae8b-6a0b689a64ed/icon',
    address: '0xbcc08d83defafd003ec20dbab1de2bf9e9e5e880',
  },
  {
    symbol: 'AERO',
    name: 'Aerodrome Finance (Base)',
    decimals: 18,
    priceUsd: 1.34,
    chain: 'BASE',
    logo: 'https://assets.coingecko.com/coins/images/31745/small/token.png',
    address: '0x940181a94A35A4569E4529A3CDfB74e38FD98631',
  },
  {
    symbol: 'USDY',
    name: 'Ondo US Dollar Yield',
    decimals: 6,
    priceUsd: 1.07,
    chain: 'SOL',
    logo: 'https://assets.coingecko.com/coins/images/31700/small/usdy.png',
    address: 'A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6',
  },
  {
    symbol: 'ETH_MAIN',
    name: 'Ether (Ethereum)',
    decimals: 18,
    priceUsd: 2975.4,
    chain: 'ETH',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    address: '0x0000000000000000000000000000000000000000',
  },
  {
    symbol: 'BTC',
    name: 'Wrapped Bitcoin',
    decimals: 8,
    priceUsd: 96420.5,
    chain: 'ETH',
    logo: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
    address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
  },
  {
    symbol: 'ENA',
    name: 'Ethena',
    decimals: 18,
    priceUsd: 0.64,
    chain: 'ETH',
    logo: 'https://assets.coingecko.com/coins/images/36530/small/ethena.png',
    address: '0x57e114B691Db790C35207b2e685D4A43181e6061',
  },
  {
    symbol: 'ARB',
    name: 'Arbitrum',
    decimals: 18,
    priceUsd: 0.78,
    chain: 'ARB',
    logo: 'https://assets.coingecko.com/coins/images/16547/small/arb.jpg',
    address: '0x912CE59144191C1204E64559FE8253a0e49E6548',
  },
  {
    symbol: 'ETH_ARB',
    name: 'Ether (Arbitrum)',
    decimals: 18,
    priceUsd: 2975.4,
    chain: 'ARB',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    address: '0x0000000000000000000000000000000000000000',
  },
].map((t) => ({ ...t, kind: 'token' }));

export const ASSETS = [...STOCKS, ...TOKENS];

export const BALANCES = {
  NVDAx: 42,
  AAPLx: 25,
  TSLAx: 12,
  SPYx: 18,
  SOL: 14.5,
  ETH: 1.85,
  ETH_RH: 1.25,
  USDC: 4200,
  USDT: 850,
  WETH: 0.2,
  NFLXx: 4,
  PLTRx: 60,
  QQQx: 6,
  GLDx: 10,
};

export const HOLDINGS = [
  { symbol: 'NVDAx', kind: 'stock', quantity: 42, avgCostUsd: 118.4 },
  { symbol: 'AAPLx', kind: 'stock', quantity: 25, avgCostUsd: 214.1 },
  { symbol: 'TSLAx', kind: 'stock', quantity: 12, avgCostUsd: 241.75 },
  { symbol: 'SPYx', kind: 'stock', quantity: 18, avgCostUsd: 574.2 },
  { symbol: 'ETH', kind: 'token', quantity: 1.85, avgCostUsd: 2812.0 },
  { symbol: 'USDC', kind: 'token', quantity: 4200, avgCostUsd: 1.0 },
];

export const PLATFORM_FEE_BPS = 100; // 1.00% fee per trade

export const FEE_WALLETS = {
  SOL: '8u8RApCj6Y15Yta54shdzefkVXWvbgvAfyocWDNY26X3',
  EVM: '0xE2EacE310f72c2594B9eB5B2EA97a7FE1847534D',
};

export function findAsset(symbol) {
  const key = String(symbol || '').toUpperCase();
  return (
    ASSETS.find((a) => a.symbol.toUpperCase() === key || (a.ticker && a.ticker.toUpperCase() === key)) ||
    null
  );
}

function round8(n) {
  return Math.round(Number(n) * 1e8) / 1e8;
}

// Deterministic fallback quote with 1% Beam fee applied.
export function demoQuote({ from, to, amount, slippageBps = 50 }) {
  const f = findAsset(from);
  const t = findAsset(to);
  if (!f || !t) return { success: false, errors: ['unknown asset'] };
  if (f.symbol === t.symbol) return { success: false, errors: ['from and to must differ'] };

  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return { success: false, errors: ['amount must be > 0'] };

  const tradeUsd = num * f.priceUsd;
  const spreadBps = Math.min(45, 8 + Math.floor(tradeUsd / 10000) * 2);
  const grossRate = (f.priceUsd / t.priceUsd) * (1 - spreadBps / 10000);
  const grossAmountOut = round8(num * grossRate);
  const feeRate = PLATFORM_FEE_BPS / 10000; // 1%
  const feeAmountOut = round8(grossAmountOut * feeRate);
  const netAmountOut = round8(grossAmountOut - feeAmountOut);
  const netRate = round8(netAmountOut / num);
  const minReceived = round8(netAmountOut * (1 - slippageBps / 10000));

  return {
    success: true,
    source: 'fallback',
    executable: false,
    from: { symbol: f.symbol, kind: f.kind, amount: String(num), chain: f.chain },
    to: { symbol: t.symbol, kind: t.kind, amount: String(netAmountOut), chain: t.chain },
    grossAmountOut: String(grossAmountOut),
    feeBps: PLATFORM_FEE_BPS,
    feeAmountOut: String(feeAmountOut),
    feeUsd: Math.round(tradeUsd * feeRate * 100) / 100,
    rate: netRate,
    inverseRate: netRate > 0 ? round8(1 / netRate) : 0,
    priceImpactBps: spreadBps,
    slippageBps,
    minReceived: String(minReceived),
    networkFeeUsd: 0.01,
    routeLabel: 'Beam Fallback',
  };
}

const round2 = (n) => Math.round(Number(n) * 100) / 100;

export function computePortfolio(holdings = HOLDINGS, assets = ASSETS) {
  const prices = Object.fromEntries(assets.map((a) => [a.symbol, a.priceUsd]));
  const rows = holdings.map((h) => {
    const mark = Number(prices[h.symbol] ?? 0);
    const qty = Number(h.quantity || 0);
    const avg = Number(h.avgCostUsd || 0);
    const value = round2(mark * qty);
    const cost = round2(avg * qty);
    const pl = round2(value - cost);
    return {
      symbol: h.symbol,
      kind: h.kind,
      quantity: qty,
      avgCostUsd: round2(avg),
      markUsd: round2(mark),
      valueUsd: value,
      costUsd: cost,
      plUsd: pl,
      plPct: cost > 0 ? round2((pl / cost) * 100) : 0,
    };
  });
  const totalValue = round2(rows.reduce((s, r) => s + r.valueUsd, 0));
  const totalCost = round2(rows.reduce((s, r) => s + r.costUsd, 0));
  const totalPl = round2(totalValue - totalCost);
  const allocation = rows
    .map((r) => ({ symbol: r.symbol, kind: r.kind, weightPct: totalValue > 0 ? round2((r.valueUsd / totalValue) * 100) : 0 }))
    .sort((a, b) => b.weightPct - a.weightPct);
  return {
    holdings: rows,
    totals: {
      valueUsd: totalValue,
      costUsd: totalCost,
      plUsd: totalPl,
      plPct: totalCost > 0 ? round2((totalPl / totalCost) * 100) : 0,
    },
    allocation,
  };
}

export const fmtUsd = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtNum = (n, d = 6) =>
  Number(n).toLocaleString('en-US', { maximumFractionDigits: d });

export function chainTag(asset) {
  if (!asset) return 'S';
  const map = { BASE: 'B', ETH: 'E', SOL: 'S', BSC: 'B', ROBINHOOD: 'R' };
  return map[asset.chain] || (asset.kind === 'stock' ? 'S' : 'B');
}
