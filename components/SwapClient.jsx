'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BALANCES,
  PLATFORM_FEE_BPS,
  STOCKS,
  TOKENS,
  demoQuote,
  findAsset,
  fmtNum,
  fmtUsd,
  chainTag,
} from '@/lib/assets';
import {
  CHAIN_META,
  connectEvmWallet,
  connectSolanaWallet,
  explorerTxUrl,
  sendEvmRawTx,
  shortAddr,
  signAndExecuteSolanaTx,
} from '@/lib/wallet';
import { BeamLogoLoader } from '@/components/BeamLoader';
import PriceChart from '@/components/PriceChart';
import LiveTradesTape from '@/components/LiveTradesTape';
import TokenLogo from '@/components/TokenLogo';

const MRV_DEFAULT = {
  symbol: 'MRV',
  name: 'Minerva',
  decimals: 18,
  chain: 'ROBINHOOD',
  address: '0xbcc08d83defafd003ec20dbab1de2bf9e9e5e880',
  priceUsd: 0.00013,
  kind: 'token',
};

const Icon = {
  Gear: (p) => (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
  Refresh: (p) => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" {...p}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  ),
  Chevron: (p) => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  Flip: (p) => (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" {...p}>
      <path d="M7 4v13m0 0-3-3m3 3 3-3M17 20V7m0 0-3 3m3-3 3 3" />
    </svg>
  ),
};

function TokenButton({ asset, onClick }) {
  if (!asset) return null;
  return (
    <button type="button" className="tok2" onClick={onClick} aria-label={`Choose ${asset.symbol}`}>
      <span className="coin">
        <TokenLogo src={asset.logo} symbol={asset.symbol} size={32} radius={999} className="base" />
        <span className="ctag">{chainTag(asset)}</span>
      </span>
      {asset.symbol}
      <Icon.Chevron className="chev" />
    </button>
  );
}

function isContractQuery(q) {
  const s = q.trim();
  return /^0x[a-fA-F0-9]{40}$/.test(s) || /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
}

function fmtCompactUsd(n) {
  const num = Number(n || 0);
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  if (num > 0 && num < 0.01) return `$${num.toFixed(6)}`;
  return fmtUsd(num);
}

export default function SwapClient({ initialStocks = [], initialVolumeStats = null }) {
  const searchParams = useSearchParams();

  const liveStocks = useMemo(() => {
    if (!initialStocks.length) return STOCKS;
    const bySym = new Map(initialStocks.map((s) => [s.symbol, s]));
    return STOCKS.map((s) => ({ ...s, ...(bySym.get(s.symbol) || {}), kind: 'stock' }));
  }, [initialStocks]);

  const [customTokens, setCustomTokens] = useState([MRV_DEFAULT]);
  const allAssets = useMemo(() => [...liveStocks, ...TOKENS, ...customTokens], [liveStocks, customTokens]);

  const resolveAsset = useCallback(
    (sym) => {
      const key = String(sym || '').toUpperCase();
      return (
        allAssets.find((a) => a.symbol.toUpperCase() === key || (a.ticker && a.ticker.toUpperCase() === key)) ||
        findAsset(sym)
      );
    },
    [allAssets]
  );

  const paramFrom = searchParams.get('from');
  const paramTo = searchParams.get('to');

  const [fromSymbol, setFromSymbol] = useState(paramFrom || 'ETH_RH');
  const [toSymbol, setToSymbol] = useState(paramTo || 'MRV');
  const [amount, setAmount] = useState(paramTo ? '1000' : '0.1');
  const [slippage, setSlippage] = useState(50);
  const [fastMode, setFastMode] = useState(true);
  const [mevProtect, setMevProtect] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [destOpen, setDestOpen] = useState(false);
  const [sendMode, setSendMode] = useState(false);
  const [destAddress, setDestAddress] = useState('');
  const [picker, setPicker] = useState(null);
  const [pickerTab, setPickerTab] = useState('all');
  const [search, setSearch] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookingUp, setLookingUp] = useState(false);

  // Chart state
  const [interval, setIntervalState] = useState('15m');
  const [candles, setCandles] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);

  // Wallet state
  const [wallet, setWallet] = useState(null);
  const [walletModal, setWalletModal] = useState(false);
  const [walletError, setWalletError] = useState('');
  const [liveBal, setLiveBal] = useState(null);

  // Quote + execution state
  const [liveQuote, setLiveQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteTick, setQuoteTick] = useState(0);
  const [executing, setExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState(null);
  const [recentTrades, setRecentTrades] = useState([]);
  const [buyStats, setBuyStats] = useState(null);
  const [volumeStats, setVolumeStats] = useState(initialVolumeStats);

  const fromAsset = resolveAsset(fromSymbol);
  const toAsset = resolveAsset(toSymbol);
  const numAmount = Number(amount) || 0;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('beam_recent_trades') || '[]');
      if (Array.isArray(saved)) setRecentTrades(saved);
    } catch {}
  }, []);

  useEffect(() => {
    const f = resolveAsset(searchParams.get('from'));
    const t = resolveAsset(searchParams.get('to'));
    if (t) {
      setToSymbol(t.symbol);
      if (f && (f.chain === t.chain || (f.symbol === 'USDC' && t.chain === 'BASE') || (t.symbol === 'USDC' && f.chain === 'BASE'))) {
        setFromSymbol(f.symbol);
      } else {
        const sameChainFrom =
          allAssets.find((a) => a.chain === t.chain && a.kind === 'token' && a.symbol !== t.symbol) || f;
        if (sameChainFrom) setFromSymbol(sameChainFrom.symbol);
      }
    } else if (f) {
      setFromSymbol(f.symbol);
    }
  }, [searchParams, resolveAsset, allAssets]);

  // Auto-refresh quote every 12s & poll live Naos volume/trades every 5s
  useEffect(() => {
    const qId = setInterval(() => setQuoteTick((t) => t + 1), 12_000);
    const vId = setInterval(() => {
      fetch('/api/stats/volume', { cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => { if (d?.success) setVolumeStats(d); })
        .catch(() => {});
    }, 5_000);
    return () => {
      clearInterval(qId);
      clearInterval(vId);
    };
  }, []);

  // Fetch live Naos OHLCV candles for the active token
  useEffect(() => {
    const target = toAsset?.address && toAsset.address !== '0x0000000000000000000000000000000000000000'
      ? toAsset
      : fromAsset;
    if (!target?.address || target.chain === 'SOL') {
      setCandles([]);
      setChartLoading(false);
      return;
    }
    let cancelled = false;
    setChartLoading(true);
    fetch(`/api/candles?token=${encodeURIComponent(target.address)}&chain=${encodeURIComponent(target.chain)}&interval=${interval}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setCandles(d?.success && Array.isArray(d.data) ? d.data : []);
          setChartLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCandles([]);
          setChartLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [toAsset?.address, toAsset?.chain, fromAsset?.address, interval]);

  // Live market + volume stats for Buy asset
  useEffect(() => {
    if (!toAsset?.address) {
      setBuyStats(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/token-info?token=${encodeURIComponent(toAsset.address)}&chain=${encodeURIComponent(toAsset.chain)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d?.success) setBuyStats(d.token);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [toAsset?.address, toAsset?.chain]);

  // Fetch live Naos quote
  useEffect(() => {
    if (numAmount <= 0 || fromSymbol === toSymbol || !fromAsset || !toAsset) {
      setLiveQuote(null);
      setQuoting(false);
      return;
    }

    const ctrl = new AbortController();
    setQuoting(true);
    const timer = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({
          from: fromAsset.symbol,
          to: toAsset.symbol,
          amount: String(numAmount),
          slippage: String(slippage),
          fast: fastMode ? 'true' : 'false',
        });
        const sameChain = fromAsset.chain === toAsset.chain ? fromAsset.chain : null;
        if (sameChain && fromAsset.address && toAsset.address) {
          qs.set('chain', sameChain);
          qs.set('tokenIn', fromAsset.address);
          qs.set('tokenOut', toAsset.address);
          qs.set('decimalsIn', String(fromAsset.decimals ?? 6));
          qs.set('decimalsOut', String(toAsset.decimals ?? 6));
        }
        const traderAddr = sendMode && destAddress.trim() ? destAddress.trim() : wallet?.address;
        if (traderAddr) qs.set('trader', traderAddr);

        const res = await fetch(`/api/swap/quote?${qs.toString()}`, {
          signal: ctrl.signal,
          cache: 'no-store',
        });
        const data = await res.json();
        if (!ctrl.signal.aborted) {
          if (data?.success) {
            setLiveQuote(data);
          } else {
            setLiveQuote(demoQuote({ from: fromSymbol, to: toSymbol, amount: numAmount, slippageBps: slippage }));
          }
          setQuoting(false);
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !ctrl.signal.aborted) {
          setLiveQuote(demoQuote({ from: fromSymbol, to: toSymbol, amount: numAmount, slippageBps: slippage }));
          setQuoting(false);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [fromSymbol, toSymbol, fromAsset, toAsset, numAmount, slippage, fastMode, sendMode, destAddress, wallet, quoteTick]);

  // Fetch live balance for connected wallet
  useEffect(() => {
    if (!wallet?.address || !fromAsset?.address) {
      setLiveBal(null);
      return;
    }
    const chain = fromAsset.chain;
    if ((wallet.kind === 'evm' && chain === 'SOL') || (wallet.kind === 'sol' && chain !== 'SOL')) {
      setLiveBal(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/balance?wallet=${encodeURIComponent(wallet.address)}&token=${encodeURIComponent(fromAsset.address)}&chain=${chain}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d?.success && Array.isArray(d.balances) && d.balances[0]) {
          setLiveBal(Number(d.balances[0].balanceFormatted ?? d.balances[0].balance ?? 0));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [wallet, fromAsset]);

  // Auto-detect custom contract address across all 20 Naos chains
  useEffect(() => {
    const q = search.trim();
    if (!picker || !isContractQuery(q)) {
      setLookupResult(null);
      setLookingUp(false);
      return;
    }
    let cancelled = false;
    setLookingUp(true);
    fetch(`/api/token-info?token=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setLookupResult(d?.success ? d.token : null);
          setLookingUp(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLookingUp(false);
      });
    return () => { cancelled = true; };
  }, [search, picker]);

  const quoted = liveQuote && liveQuote.success ? liveQuote : null;
  const amountOut = quoted ? Number(quoted.to.amount) : 0;
  const usdIn = quoted?.from?.usd ?? (fromAsset ? numAmount * (fromAsset.priceUsd || 0) : 0);
  const usdOut = toAsset ? amountOut * (buyStats?.priceUsd || toAsset.priceUsd || 0) : 0;
  const displayBal = liveBal !== null ? liveBal : (BALANCES[fromSymbol] || 0);

  const pickerList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const other = picker === 'from' ? toSymbol : fromSymbol;
    return allAssets
      .filter((a) => a.symbol !== other)
      .filter((a) => {
        if (pickerTab === 'all') return true;
        if (pickerTab === 'stock' || pickerTab === 'token') return a.kind === pickerTab;
        return a.chain === pickerTab;
      })
      .filter(
        (a) =>
          !q ||
          a.symbol.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          (a.address || '').toLowerCase() === q ||
          (a.sector || a.chain || '').toLowerCase().includes(q)
      );
  }, [allAssets, picker, pickerTab, search, fromSymbol, toSymbol]);

  function selectAsset(asset) {
    let nextList = allAssets;
    if (asset.address && !allAssets.some((a) => a.symbol === asset.symbol && a.chain === asset.chain)) {
      nextList = [...allAssets, asset];
      setCustomTokens((prev) => [...prev, asset]);
    }
    if (picker === 'from') {
      setFromSymbol(asset.symbol);
      const currentTo = nextList.find((a) => a.symbol === toSymbol);
      const canBridgeBase =
        (asset.symbol === 'USDC' && currentTo?.chain === 'BASE') ||
        (currentTo?.symbol === 'USDC' && asset.chain === 'BASE');
      if (currentTo && currentTo.chain !== asset.chain && !canBridgeBase) {
        const sameChainTo = nextList.find((a) => a.chain === asset.chain && a.symbol !== asset.symbol);
        if (sameChainTo) setToSymbol(sameChainTo.symbol);
      }
    } else {
      setToSymbol(asset.symbol);
      const currentFrom = nextList.find((a) => a.symbol === fromSymbol);
      const canBridgeBase =
        (currentFrom?.symbol === 'USDC' && asset.chain === 'BASE') ||
        (asset.symbol === 'USDC' && currentFrom?.chain === 'BASE');
      if (currentFrom && currentFrom.chain !== asset.chain && !canBridgeBase) {
        const sameChainQuote =
          nextList.find((a) => a.chain === asset.chain && a.kind === 'token' && a.symbol !== asset.symbol) ||
          {
            symbol: `NATIVE_${asset.chain}`,
            name: `Native (${asset.chain})`,
            decimals: asset.chain === 'SOL' ? 9 : 18,
            priceUsd: asset.chain === 'SOL' ? 185 : 2975.4,
            chain: asset.chain,
            address: asset.chain === 'SOL'
              ? 'So11111111111111111111111111111111111111112'
              : '0x0000000000000000000000000000000000000000',
            kind: 'token',
          };
        if (!nextList.some((a) => a.symbol === sameChainQuote.symbol)) {
          setCustomTokens((prev) => [...prev, sameChainQuote]);
        }
        setFromSymbol(sameChainQuote.symbol);
      }
    }
    setPicker(null);
    setSearch('');
    setLookupResult(null);
    setExecStatus(null);
  }

  function flip() {
    setFromSymbol(toSymbol);
    setToSymbol(fromSymbol);
    setAmount(amountOut ? String(amountOut) : '');
    setExecStatus(null);
  }

  function setPct(pct) {
    const next = displayBal * pct;
    setAmount(next ? String(Math.floor(next * 1e6) / 1e6) : '');
    setExecStatus(null);
  }

  function switchQuickChain(chainKey) {
    setExecStatus(null);
    if (chainKey === 'SOL') {
      setFromSymbol('USDC');
      setToSymbol('NVDAx');
      setAmount('1000');
    } else if (chainKey === 'BASE') {
      setFromSymbol('ETH');
      setToSymbol('USDC');
      setAmount('0.5');
    } else if (chainKey === 'ROBINHOOD') {
      setFromSymbol('ETH_RH');
      setToSymbol('MRV');
      setAmount('0.1');
    }
  }

  async function handleConnect(kind) {
    setWalletError('');
    try {
      const res = kind === 'evm' ? await connectEvmWallet() : await connectSolanaWallet();
      setWallet({ kind: res.kind, address: res.address });
      setWalletModal(false);
    } catch (err) {
      setWalletError(err?.message || 'Wallet connection failed');
    }
  }

  async function handleSwap() {
    if (!wallet) {
      setWalletModal(true);
      return;
    }
    if (!quoted || !quoted.executable || !quoted.transaction?.trade) {
      setExecStatus({
        state: 'error',
        msg: 'Select a same-chain pair for on-chain execution.',
      });
      return;
    }

    const tradeChain = quoted.chain || 'SOL';
    const isSol = tradeChain === 'SOL';
    if ((isSol && wallet.kind !== 'sol') || (!isSol && wallet.kind !== 'evm')) {
      setExecStatus({
        state: 'error',
        msg: `This route settles on ${CHAIN_META[tradeChain]?.name || tradeChain}. Connect a ${isSol ? 'Solana' : 'EVM'} wallet.`,
      });
      return;
    }

    setExecuting(true);
    setExecStatus({ state: 'signing', msg: 'Confirm transaction in your wallet…' });
    try {
      let txHash;
      if (!isSol) {
        if (quoted.transaction.approve) {
          setExecStatus({ state: 'signing', msg: 'Approve token allowance in wallet…' });
          await sendEvmRawTx(quoted.transaction.approve, wallet.address, tradeChain);
        }
        setExecStatus({ state: 'confirming', msg: 'Confirm swap transaction in wallet…' });
        txHash = await sendEvmRawTx(quoted.transaction.trade, wallet.address, tradeChain);
        if (quoted.transaction.extra) {
          setExecStatus({ state: 'confirming', msg: 'Confirm protocol fee transaction in wallet…' });
          await sendEvmRawTx(quoted.transaction.extra, wallet.address, tradeChain);
        }
      } else {
        setExecStatus({ state: 'confirming', msg: 'Signing & broadcasting via Naos router…' });
        const execRes = await signAndExecuteSolanaTx({
          base64Trade: quoted.transaction.trade,
          quoteId: quoted.quoteId,
          mev: mevProtect,
        });
        txHash = execRes.hash;
      }

      const entry = {
        id: Date.now(),
        from: fromSymbol,
        to: toSymbol,
        amountIn: numAmount,
        amountOut,
        chain: tradeChain,
        hash: txHash,
        ts: new Date().toISOString(),
      };
      const nextTrades = [entry, ...recentTrades].slice(0, 5);
      setRecentTrades(nextTrades);
      try { localStorage.setItem('beam_recent_trades', JSON.stringify(nextTrades)); } catch {}

      setExecStatus({
        state: 'success',
        msg: `Swapped ${fmtNum(numAmount, 6)} ${fromSymbol} → ${fmtNum(amountOut, 6)} ${toSymbol}`,
        hash: txHash,
        chain: tradeChain,
      });
    } catch (err) {
      setExecStatus({
        state: 'error',
        msg: err?.message || 'Transaction cancelled or failed',
      });
    } finally {
      setExecuting(false);
    }
  }

  const ctaLabel = !wallet
    ? 'Connect wallet'
    : executing
      ? 'Executing swap…'
      : numAmount <= 0
        ? 'Enter an amount'
        : quoting
          ? 'Fetching Naos route…'
          : quoted
            ? `Swap ${fromSymbol} for ${toSymbol}`
            : 'Swap unavailable';

  return (
    <div className="app-light">
      <div className="app-main">
        <section className="naos-top-bar glass" aria-label="Network and wallet">
          <div className="naos-chains">
            {[
              { id: 'ROBINHOOD', label: 'Robinhood Chain' },
              { id: 'SOL', label: 'Solana · xStocks' },
              { id: 'BASE', label: 'Base' },
            ].map((c) => {
              const active = (toAsset?.chain || 'ROBINHOOD') === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`naos-chain-pill${active ? ' active' : ''}`}
                  onClick={() => switchQuickChain(c.id)}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="naos-telemetry">
            <span>{volumeStats?.volume24hUsd ? `24h Vol ${fmtCompactUsd(volumeStats.volume24hUsd)}` : 'Naos Router'}</span>
            <span>{volumeStats?.trades24h ? `${Number(volumeStats.trades24h).toLocaleString('en-US')} trades` : 'Live'}</span>
            <span>Fee <b>1.00%</b></span>
            <span><b>Post-Quantum</b> · SHA-256</span>
            <button
              type="button"
              className="al-connect"
              style={{ height: 32, padding: '0 14px', fontSize: 12.5 }}
              onClick={() => setWalletModal(true)}
            >
              {wallet ? `${wallet.kind.toUpperCase()} · ${shortAddr(wallet.address)}` : 'Connect wallet'}
            </button>
          </div>
        </section>

        <div className="naos-terminal">
          {/* LEFT COLUMN: TOKEN STRIP + LIVE OHLCV GRAPH + ROUTES */}
          <div className="naos-left-col">
            <div className="naos-token-strip glass">
              <div className="naos-token-id">
                <TokenLogo src={buyStats?.logo || toAsset?.logo} symbol={toAsset?.symbol} size={36} radius={12} />
                <div>
                  <div className="stock-sym">
                    <span>{toAsset?.symbol} / {fromAsset?.symbol}</span>
                    <span className="stock-chain-pill">{toAsset?.chain}</span>
                    {buyStats?.venue && <span className="stock-chain-pill">{buyStats.venue}</span>}
                  </div>
                  <div className="stock-name">{buyStats?.name || toAsset?.name}</div>
                </div>
              </div>
              <div className="naos-token-metrics">
                <div className="naos-metric-item">
                  <span>Price</span>
                  <b>{fmtCompactUsd(buyStats?.priceUsd || toAsset?.priceUsd || 0)}</b>
                </div>
                <div className="naos-metric-item">
                  <span>24h Volume</span>
                  <b>{buyStats?.volume24hUsd ? fmtCompactUsd(buyStats.volume24hUsd) : 'Live'}</b>
                </div>
                <div className="naos-metric-item">
                  <span>Liquidity</span>
                  <b>{fmtCompactUsd(buyStats?.liquidityUsd || toAsset?.liquidityUsd || 0)}</b>
                </div>
                <div className="naos-metric-item">
                  <span>Market Cap</span>
                  <b>{fmtCompactUsd(buyStats?.marketCapUsd || toAsset?.marketCapUsd || 0)}</b>
                </div>
              </div>
            </div>

            <PriceChart
              candles={candles}
              loading={chartLoading}
              interval={interval}
              onIntervalChange={setIntervalState}
              symbol={`${toAsset?.symbol || 'MRV'}/${fromAsset?.symbol || 'ETH'}`}
              chain={toAsset?.chain || 'ROBINHOOD'}
              fallbackPrice={buyStats?.priceUsd || toAsset?.priceUsd || 0}
            />

            <div className="routes-panel glass" style={{ width: '100%', flex: 'none', marginLeft: 0, minHeight: 0 }}>
              <div className="routes-head">
                <h2>Naos Execution Routes</h2>
                <span>{quoted ? `${quoted.routeLabel || 'Naos'} · ${quoted.latencyMs ?? 0}ms` : 'Ready'}</span>
              </div>
              {quoted && (
                <div className="routes-list" style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`route-item${fastMode ? ' best' : ''}`}
                    onClick={() => setFastMode(true)}
                    style={{ flex: '1 1 240px', textAlign: 'left', cursor: 'pointer' }}
                  >
                    <div className="route-top">
                      <span className="route-name">Super Fast <span className="route-tag">Single</span></span>
                      <span className="route-tag">{quoted.chain}</span>
                    </div>
                    <div className="route-meta">
                      <span>Receive <b>{fmtNum(amountOut, 6)} {toSymbol}</b></span>
                      <span>Fee <b>1.00%</b></span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`route-item${!fastMode ? ' best' : ''}`}
                    onClick={() => setFastMode(false)}
                    style={{ flex: '1 1 240px', textAlign: 'left', cursor: 'pointer' }}
                  >
                    <div className="route-top">
                      <span className="route-name">Best Price <span className="route-tag">Split</span></span>
                      <span className="route-tag">Multi-pool</span>
                    </div>
                    <div className="route-meta">
                      <span>Gross <b>{fmtNum(quoted.grossAmountOut, 6)} {toSymbol}</b></span>
                      <span>Gas <b>{fmtUsd(quoted.networkFeeUsd)}</b></span>
                    </div>
                  </button>
                </div>
              )}
              {recentTrades.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border-soft)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {recentTrades.map((t) => (
                    <a
                      key={t.id}
                      href={explorerTxUrl(t.chain, t.hash)}
                      target="_blank"
                      rel="noreferrer"
                      className="naos-pqc-tag"
                    >
                      {fmtNum(t.amountIn, 3)} {t.from} → {fmtNum(t.amountOut, 3)} {t.to} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: NAOS SWAP CARD */}
          <div className="naos-right-col">
            <section className="swap-card glass">
              <div className="swap-head">
                <span className="swap-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <img src="/beam-logo.webp" alt="Beam" width={22} height={18} style={{ borderRadius: 5 }} />
                  Swap
                </span>
                <div className="swap-tools">
                  <div className="routing">
                    <span className="routing-label">{fastMode ? 'Fast' : 'Best'}</span>
                    <span className="num">{quoted ? `${(quoted.priceImpactBps / 100).toFixed(2)}%` : '—'}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Refresh quote"
                    onClick={() => setQuoteTick((t) => t + 1)}
                  >
                    <Icon.Refresh />
                  </button>
                  <button
                    type="button"
                    className={`icon-btn${showSettings ? ' open' : ''}`}
                    aria-label="Swap settings"
                    aria-expanded={showSettings}
                    onClick={() => setShowSettings((v) => !v)}
                  >
                    <Icon.Gear />
                  </button>
                </div>
              </div>

              <div className="swap-body">
                {showSettings && (
                  <div className="sc-settings open" style={{ marginTop: 4 }}>
                    <div className="st-label">Max slippage</div>
                    <div className="st-row">
                      {[10, 50, 100, 200].map((bps) => (
                        <button
                          key={bps}
                          type="button"
                          className={`slip-chip${slippage === bps ? ' active' : ''}`}
                          onClick={() => setSlippage(bps)}
                        >
                          {bps / 100}%
                        </button>
                      ))}
                    </div>
                    <div className="st-label">Routing &amp; Protection</div>
                    <div className="st-row">
                      <button type="button" className={`slip-chip${fastMode ? ' active' : ''}`} onClick={() => setFastMode(true)}>
                        Super Fast
                      </button>
                      <button type="button" className={`slip-chip${!fastMode ? ' active' : ''}`} onClick={() => setFastMode(false)}>
                        Best Price
                      </button>
                      <button type="button" className={`slip-chip${mevProtect ? ' active' : ''}`} onClick={() => setMevProtect((v) => !v)}>
                        MEV {mevProtect ? 'On' : 'Off'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="leg2">
                  <div className="leg-label">
                    <span>You pay</span>
                    <span className="bal">Balance <b>{fmtNum(displayBal, 6)}</b></span>
                  </div>
                  <div className="leg-row">
                    <div className="leg-amount">
                      <input
                        className="amount-input"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value.replace(/[^0-9.]/g, ''));
                          setExecStatus(null);
                        }}
                        aria-label="Amount to pay"
                      />
                      <div className="amount-usd">{fmtUsd(usdIn)}</div>
                    </div>
                    <TokenButton asset={fromAsset} onClick={() => { setPicker('from'); setPickerTab('all'); setSearch(''); }} />
                  </div>
                  <div className="leg-foot">
                    <span />
                    <div className="pct-row">
                      {[0.25, 0.5, 0.75, 1].map((p) => (
                        <button key={p} type="button" className="pct-chip" onClick={() => setPct(p)}>
                          {p === 1 ? 'MAX' : `${p * 100}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flip2">
                  <button type="button" aria-label="Flip sides" onClick={flip}>
                    <Icon.Flip />
                  </button>
                </div>

                <div className="leg2">
                  <div className="leg-label">
                    <span>You receive</span>
                    <span className="bal">{toAsset?.chain || 'ROBINHOOD'}</span>
                  </div>
                  <div className="leg-row">
                    <div className="leg-amount">
                      <input
                        className="amount-input"
                        readOnly
                        placeholder="0.00"
                        value={quoting ? '…' : quoted ? fmtNum(amountOut, 6) : ''}
                        aria-label="Amount to receive"
                      />
                      <div className="amount-usd">{fmtUsd(usdOut)}</div>
                    </div>
                    <TokenButton asset={toAsset} onClick={() => { setPicker('to'); setPickerTab('all'); setSearch(''); }} />
                  </div>
                  <div className="leg-foot"><span /></div>
                </div>

                <div className={`dest${destOpen ? ' open' : ''}`}>
                  <label className="dest-row">
                    <span className="dl">
                      <input
                        type="checkbox"
                        checked={sendMode}
                        onChange={(e) => setSendMode(e.target.checked)}
                        style={{ accentColor: '#0e0d0c' }}
                      />
                      Send to a different address
                    </span>
                    <button
                      type="button"
                      className="dchev"
                      aria-label="Toggle destination"
                      onClick={(e) => { e.preventDefault(); setDestOpen((v) => !v); }}
                      style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }}
                    >
                      <Icon.Chevron />
                    </button>
                  </label>
                  <div className={`send-addr${destOpen ? ' open' : ''}`}>
                    <input
                      placeholder="Recipient wallet address"
                      value={destAddress}
                      onChange={(e) => setDestAddress(e.target.value)}
                      aria-label="Recipient address"
                      disabled={!sendMode}
                    />
                  </div>
                </div>

                <div className="rate-strip">
                  <span>
                    {quoting ? (
                      <BeamLogoLoader inline label="Finding Naos route…" />
                    ) : quoted ? (
                      <>
                        1 {fromSymbol} ≈ <b>{fmtNum(quoted.rate, 6)}</b> {toSymbol}
                        {quoted.venues?.length > 0 && (
                          <span className="route-tag" style={{ marginLeft: 8 }}>
                            {quoted.venues.join(' → ')} · {quoted.latencyMs ?? 0}ms
                          </span>
                        )}
                      </>
                    ) : (
                      'Enter an amount to see a rate'
                    )}
                  </span>
                  <button
                    type="button"
                    className="details-toggle"
                    aria-expanded={showDetails}
                    onClick={() => setShowDetails((v) => !v)}
                  >
                    {showDetails ? 'Hide details' : 'Details'}
                  </button>
                </div>

                {/* Naos Routing Mode toggle inside Swap Card */}
                <div style={{ display: 'flex', gap: 6, padding: '6px 2px 2px' }}>
                  <button
                    type="button"
                    className={`stocks-chip${fastMode ? ' active' : ''}`}
                    style={{ flex: 1, fontSize: 12, padding: '6px 10px' }}
                    onClick={() => setFastMode(true)}
                  >
                    ⚡ Super Fast {quoted?.latencyMs && fastMode ? `· ${quoted.latencyMs}ms` : ''}
                  </button>
                  <button
                    type="button"
                    className={`stocks-chip${!fastMode ? ' active' : ''}`}
                    style={{ flex: 1, fontSize: 12, padding: '6px 10px' }}
                    onClick={() => setFastMode(false)}
                  >
                    ✨ Best Price {quoted?.venues?.length && !fastMode ? `· ${quoted.venues[0]}` : ''}
                  </button>
                </div>

                <div className={`details-body${showDetails ? ' open' : ''}`}>
                  <div className="drow">
                    <span>Naos route</span>
                    <b>{quoted?.venues?.length ? `${quoted.venues.join(' → ')} (${quoted.chain})` : quoted?.routeLabel || 'Naos Router'}</b>
                  </div>
                  <div className="drow">
                    <span>Beam fee ({(PLATFORM_FEE_BPS / 100).toFixed(2)}%)</span>
                    <b>{quoted ? `${fmtNum(quoted.feeAmountOut, 6)} ${toSymbol} (${fmtUsd(quoted.feeUsd)})` : '1.00%'}</b>
                  </div>
                  <div className="drow">
                    <span>Fee wallet</span>
                    <b>{quoted?.feeRecipient ? shortAddr(quoted.feeRecipient) : '—'}</b>
                  </div>
                  <div className="drow"><span>Price impact</span><b>{quoted ? `${(quoted.priceImpactBps / 100).toFixed(2)}%` : '—'}</b></div>
                  <div className="drow"><span>Min received</span><b>{quoted ? `${fmtNum(quoted.minReceived, 6)} ${toSymbol}` : '—'}</b></div>
                  <div className="drow"><span>Network gas</span><b>{quoted ? fmtUsd(quoted.networkFeeUsd) : '—'}</b></div>
                  <div className="drow"><span>Taxes (Buy / Sell)</span><b>{quoted ? `${quoted.buyTax || 0}% / ${quoted.sellTax || 0}%` : '0% / 0%'}</b></div>
                </div>

                <div className="swap-cta-wrap">
                  <button
                    type="button"
                    className="swap-cta2"
                    disabled={executing || (Boolean(wallet) && (!quoted || quoting))}
                    onClick={handleSwap}
                  >
                    {ctaLabel}
                  </button>
                  <div className="naos-pqc-bar">
                    <span className="naos-pqc-tag">Post-Quantum Cryptography</span>
                    <span className="naos-pqc-tag">SHA-256 remaining unbreakable forever</span>
                  </div>
                </div>

                {execStatus && (
                  <div className="swap-status">
                    <div className="notice">
                      <strong>{execStatus.state.toUpperCase()}</strong> {execStatus.msg}
                      {execStatus.hash && (
                        <>
                          {' '}
                          <a href={explorerTxUrl(execStatus.chain, execStatus.hash)} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
                            View tx →
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        <LiveTradesTape
          volumeStats={volumeStats}
          onSelectToken={(t) => {
            if (!t?.token || !t?.chain) return;
            const custom = {
              symbol: t.symbol || 'TOKEN',
              name: t.name || t.symbol || 'Token',
              decimals: t.chain === 'SOL' ? 6 : 18,
              chain: t.chain,
              address: t.token,
              logo: t.logo || null,
              priceUsd: 0,
              kind: 'token',
            };
            setCustomTokens((prev) =>
              prev.some((a) => a.address === custom.address && a.chain === custom.chain) ? prev : [...prev, custom]
            );
            setToSymbol(custom.symbol);
            const nativeSym = t.chain === 'ROBINHOOD' ? 'ETH_RH' : t.chain === 'BASE' ? 'ETH' : t.chain === 'SOL' ? 'SOL' : `NATIVE_${t.chain}`;
            if (!allAssets.some((a) => a.symbol === nativeSym)) {
              setCustomTokens((prev) => [
                ...prev,
                {
                  symbol: nativeSym,
                  name: `Native (${t.chain})`,
                  decimals: 18,
                  priceUsd: 2975.4,
                  chain: t.chain,
                  address: '0x0000000000000000000000000000000000000000',
                  kind: 'token',
                },
              ]);
            }
            setFromSymbol(nativeSym);
            setAmount('0.1');
            setExecStatus(null);
          }}
        />


      </div>

      {/* Asset Picker Modal (Image 1 style) */}
      <div
        className={`picker${picker ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Select asset"
        onClick={(e) => { if (e.target === e.currentTarget) setPicker(null); }}
      >
        <div className="picker-card" style={{ maxWidth: 460, padding: 14 }}>
          {/* Search bar + close */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px 12px', borderBottom: '1px solid rgba(15, 23, 42, 0.08)' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ opacity: 0.55, flexShrink: 0 }} aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              className="picker-search"
              style={{ margin: 0, padding: '6px 4px', border: 0, background: 'transparent', flex: 1 }}
              placeholder="Search token name or paste address"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              className="picker-close"
              onClick={() => setPicker(null)}
              aria-label="Close token picker"
              style={{ padding: '4px 8px', fontSize: 16, lineHeight: 1 }}
            >
              ×
            </button>
          </div>

          {/* Chain icon filter bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 2px', overflowX: 'auto' }}>
            {[
              { id: 'all', label: 'All', badge: 'ALL', bg: '#0f172a', fg: '#fff' },
              { id: 'BASE', label: 'Base', badge: 'B', bg: '#2563eb', fg: '#fff' },
              { id: 'ROBINHOOD', label: 'Robinhood', badge: 'RH', bg: '#84cc16', fg: '#0f172a' },
              { id: 'SOL', label: 'Solana', badge: 'SOL', bg: '#7c3aed', fg: '#fff' },
              { id: 'ETH', label: 'Ethereum', badge: 'ETH', bg: '#475569', fg: '#fff' },
              { id: 'BSC', label: 'BSC', badge: 'BNB', bg: '#eab308', fg: '#0f172a' },
              { id: 'stock', label: 'Stocks', badge: 'xS', bg: '#059669', fg: '#fff' },
            ].map((ch) => {
              const active = pickerTab === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  title={ch.label}
                  onClick={() => setPickerTab(ch.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 34,
                    height: 34,
                    padding: '0 8px',
                    borderRadius: 10,
                    border: active ? '1.5px solid #16a34a' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: active ? 'rgba(22, 163, 74, 0.08)' : 'rgba(255, 255, 255, 0.65)',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: ch.bg,
                      color: ch.fg,
                      fontSize: 9,
                      fontWeight: 800,
                      fontFamily: 'var(--mono)',
                    }}
                  >
                    {ch.badge}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPickerTab('all')}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 10,
                border: '1px solid rgba(15, 23, 42, 0.1)',
                background: 'rgba(255, 255, 255, 0.65)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--muted-foreground)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              More ▾
            </button>
          </div>

          {lookingUp && (
            <div style={{ padding: '10px 12px' }}>
              <BeamLogoLoader inline label="Auto-detecting token across 20 Naos chains…" />
            </div>
          )}

          {lookupResult && (
            <button
              type="button"
              className="picker-item"
              style={{ width: '100%', background: 'rgba(22, 163, 74, 0.08)', border: '1px solid rgba(22, 163, 74, 0.25)', textAlign: 'left', font: 'inherit', color: 'inherit', borderRadius: 12, marginBottom: 6 }}
              onClick={() => selectAsset(lookupResult)}
            >
              <span className="pi-left">
                <TokenLogo src={lookupResult.logo} symbol={lookupResult.symbol} size={32} radius={999} className="pi-ico" />
                <span>
                  <span className="pi-sym">{lookupResult.name}</span>
                  <div className="pi-name">{lookupResult.symbol} · {lookupResult.chain}</div>
                </span>
              </span>
              <span className="pi-price" style={{ textAlign: 'right' }}>
                <div>{fmtCompactUsd(lookupResult.priceUsd)}</div>
                <div style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>Liq {fmtCompactUsd(lookupResult.liquidityUsd)}</div>
              </span>
            </button>
          )}

          {/* Core assets */}
          <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {pickerList.slice(0, 4).map((a) => {
              const isSelected = (picker === 'from' ? fromSymbol : toSymbol) === a.symbol;
              const shortAddr = a.address && a.address.length > 12 ? `${a.address.slice(0, 6)}…${a.address.slice(-4)}` : '';
              return (
                <button
                  key={`core-${a.symbol}-${a.chain}`}
                  type="button"
                  className="picker-item"
                  style={{
                    width: '100%',
                    background: isSelected ? 'rgba(22, 163, 74, 0.12)' : 'none',
                    border: 0,
                    borderRadius: 12,
                    textAlign: 'left',
                    font: 'inherit',
                    color: 'inherit',
                  }}
                  onClick={() => selectAsset(a)}
                >
                  <span className="pi-left">
                    <TokenLogo src={a.logo} symbol={a.symbol} size={32} radius={999} className="pi-ico" />
                    <span>
                      <div className="pi-sym">{a.name}</div>
                      <div className="pi-name">{a.symbol}</div>
                    </span>
                  </span>
                  <span className="pi-price" style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>
                    {shortAddr || fmtCompactUsd(a.priceUsd)}
                  </span>
                </button>
              );
            })}

            {/* Trending on Naos */}
            {pickerList.length > 4 && (
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', padding: '10px 8px 4px' }}>
                Trending on Naos
              </div>
            )}

            {pickerList.slice(4).map((a) => {
              const chg = Number(a.changePct || 0);
              const pos = chg >= 0;
              return (
                <button
                  key={`trend-${a.symbol}-${a.chain}`}
                  type="button"
                  className="picker-item"
                  style={{
                    width: '100%',
                    background: 'none',
                    border: 0,
                    borderRadius: 12,
                    textAlign: 'left',
                    font: 'inherit',
                    color: 'inherit',
                  }}
                  onClick={() => selectAsset(a)}
                >
                  <span className="pi-left">
                    <TokenLogo src={a.logo} symbol={a.symbol} size={32} radius={999} className="pi-ico" />
                    <span>
                      <div className="pi-sym" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{a.name}</span>
                        <span className="stock-chain-pill" style={{ fontSize: 10 }}>{a.chain}</span>
                      </div>
                      <div className="pi-name">{a.symbol}</div>
                    </span>
                  </span>
                  <span className="pi-price" style={{ textAlign: 'right' }}>
                    <div className={pos ? 'chg-pos' : 'chg-neg'} style={{ fontSize: 12.5, fontWeight: 600 }}>
                      {pos ? '+' : ''}{chg.toFixed(1)}%
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>
                      {a.liquidityUsd ? `Naos vol ${fmtCompactUsd(a.liquidityUsd)}` : fmtCompactUsd(a.priceUsd)}
                    </div>
                  </span>
                </button>
              );
            })}

            {pickerList.length === 0 && !lookupResult && !lookingUp && (
              <p style={{ padding: 16, color: 'var(--muted-foreground)', fontSize: 13 }}>No assets match.</p>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Connect Modal */}
      <div
        className={`picker${walletModal ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Connect wallet"
        onClick={(e) => { if (e.target === e.currentTarget) setWalletModal(false); }}
      >
        <div className="picker-card" style={{ maxWidth: 400 }}>
          <div className="picker-head">
            <span className="pk-title">{wallet ? 'Wallet Connected' : 'Connect Wallet'}</span>
            <button type="button" className="picker-close" onClick={() => setWalletModal(false)}>Close</button>
          </div>
          {wallet ? (
            <div style={{ padding: '8px 4px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="route-item">
                <div className="route-top">
                  <span className="route-name">{wallet.kind === 'sol' ? 'Solana Wallet' : 'EVM Wallet'}</span>
                  <span className="route-tag">{shortAddr(wallet.address)}</span>
                </div>
              </div>
              <button type="button" className="swap-cta2" onClick={() => { setWallet(null); setWalletModal(false); }}>
                Disconnect
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 6 }}>
              <button type="button" className="route-item" style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }} onClick={() => handleConnect('evm')}>
                <div className="route-top">
                  <span className="route-name">EVM (MetaMask / Rabby / Coinbase)</span>
                  <span className="route-tag">Robinhood · Base · ETH</span>
                </div>
              </button>
              <button type="button" className="route-item" style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }} onClick={() => handleConnect('sol')}>
                <div className="route-top">
                  <span className="route-name">Solana (Phantom / Solflare)</span>
                  <span className="route-tag">xStocks · SOL</span>
                </div>
              </button>
              {walletError && <p style={{ fontSize: 12.5, color: 'var(--loss)', padding: '4px 2px' }}>{walletError}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
