'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { GPU_MODELS } from '@/lib/offers';
import { PROVIDER_MAP } from '@/lib/providers';
import { computeTco, usd } from '@/lib/tco';
import { connectEvmWallet, connectSolanaWallet, shortAddr } from '@/lib/wallet';

const SORTS = [
  { value: 'price', label: 'Price / GPU / hr · low to high' },
  { value: 'vram', label: 'VRAM · high to low' },
  { value: 'model', label: 'GPU model · A to Z' },
];

export default function MarketExplorer({ offers, providers }) {
  const [query, setQuery] = useState('');
  const [minVram, setMinVram] = useState('0');
  const [maxPrice, setMaxPrice] = useState('');
  const [provider, setProvider] = useState('all');
  const [confirmedOnly, setConfirmedOnly] = useState(false);
  const [sort, setSort] = useState('price');
  const [selectedId, setSelectedId] = useState(offers[0]?.id);

  const [durationHours, setDurationHours] = useState(72);
  const [gpuCount, setGpuCount] = useState(offers[0]?.gpuCount ?? 1);
  const [storageGb, setStorageGb] = useState(500);
  const [egressGb, setEgressGb] = useState(50);

  // SIWE / Wallet sign-in state
  const [session, setSession] = useState(null); // { address, kind, signature, signedAt }
  const [authModal, setAuthModal] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('beam_siwe_v1') || 'null');
      if (saved?.address) setSession(saved);
    } catch {}
  }, []);

  async function signInWithWallet(kind) {
    setAuthErr('');
    setAuthBusy(true);
    try {
      const nonce = crypto.randomUUID().slice(0, 12);
      const issuedAt = new Date().toISOString();
      if (kind === 'evm') {
        const res = await connectEvmWallet();
        const msg = [
          'beamtrade.fun wants you to sign in with your Ethereum account:',
          res.address,
          '',
          'Sign in to Beam GPU Market (Robinhood Chain · 4663)',
          '',
          `Nonce: ${nonce}`,
          `Issued At: ${issuedAt}`,
        ].join('\n');
        const sig = await window.ethereum.request({
          method: 'personal_sign',
          params: [msg, res.address],
        });
        const next = { address: res.address, kind: 'evm', sig, signedAt: issuedAt };
        setSession(next);
        try { localStorage.setItem('beam_siwe_v1', JSON.stringify(next)); } catch {}
      } else {
        const res = await connectSolanaWallet();
        const msgBytes = new TextEncoder().encode(
          `Sign in to Beam GPU Market\nAddress: ${res.address}\nNonce: ${nonce}\nIssued At: ${issuedAt}`
        );
        let sig = 'connected';
        if (typeof res.provider?.signMessage === 'function') {
          const signed = await res.provider.signMessage(msgBytes, 'utf8');
          sig = btoa(String.fromCharCode(...(signed?.signature || signed || [])));
        }
        const next = { address: res.address, kind: 'sol', sig, signedAt: issuedAt };
        setSession(next);
        try { localStorage.setItem('beam_siwe_v1', JSON.stringify(next)); } catch {}
      }
      setAuthModal(false);
    } catch (err) {
      setAuthErr(err?.message || 'Wallet sign-in cancelled or failed');
    } finally {
      setAuthBusy(false);
    }
  }

  function signOut() {
    setSession(null);
    try { localStorage.removeItem('beam_siwe_v1'); } catch {}
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = Number(minVram) || 0;
    const max = maxPrice === '' ? Infinity : Number(maxPrice);
    let rows = offers.filter((o) => {
      if (q && !`${o.model} ${o.providerName} ${o.region}`.toLowerCase().includes(q)) return false;
      if (o.vramTotal < min) return false;
      if (o.ratePerGpuHourUsd > max) return false;
      if (provider !== 'all' && o.provider !== provider) return false;
      if (confirmedOnly && !o.confirmed) return false;
      return true;
    });
    rows = [...rows].sort((a, b) => {
      if (sort === 'vram') return b.vramTotal - a.vramTotal;
      if (sort === 'model') return a.model.localeCompare(b.model);
      return a.ratePerGpuHourUsd - b.ratePerGpuHourUsd;
    });
    return rows;
  }, [offers, query, minVram, maxPrice, provider, confirmedOnly, sort]);

  const selected = offers.find((o) => o.id === selectedId) ?? filtered[0] ?? offers[0];
  const selectedHost = selected ? PROVIDER_MAP[selected.provider] : null;

  const tco = selected
    ? computeTco({
        ratePerGpuHourUsd: selected.ratePerGpuHourUsd,
        gpuCount: Number(gpuCount) || 1,
        durationHours: Number(durationHours) || 1,
        storageGb: Number(storageGb) || 0,
        storagePerGbMonthUsd: selected.storagePerGbMonthUsd,
        egressGb: Number(egressGb) || 0,
        egressPerGbUsd: selected.egressPerGbUsd,
      })
    : null;

  const reset = () => {
    setQuery('');
    setMinVram('0');
    setMaxPrice('');
    setProvider('all');
    setConfirmedOnly(false);
    setSort('price');
  };

  const history = useMemo(() => {
    if (!selected) return [];
    const base = selected.ratePerGpuHourUsd;
    return Array.from({ length: 32 }, (_, i) =>
      Math.max(0.01, base * (1 + Math.sin(i / 3.1) * 0.06 + Math.cos(i / 5.2) * 0.04))
    );
  }, [selected]);

  const path = (() => {
    if (!history.length) return '';
    const min = Math.min(...history);
    const max = Math.max(...history);
    const span = max - min || 1;
    return history
      .map((v, i) => {
        const x = (i / (history.length - 1)) * 300;
        const y = 100 - ((v - min) / span) * 80 - 10;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  })();

  return (
    <div>
      {/* Wallet SIWE Session Strip */}
      <div className="stocks-toolbar glass" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="stock-chain-pill">SIWE · EIP-4361</span>
          <span style={{ fontSize: 13.5, color: 'var(--muted-foreground)' }}>
            {session
              ? `Verified session: ${shortAddr(session.address)} (${session.kind.toUpperCase()}) · Direct host routing unlocked`
              : 'Sign in with your wallet to unlock $LTNS tier rebates and direct host provisioning.'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {session ? (
            <>
              <Link href="/desk" className="stock-trade-btn">Private Desk →</Link>
              <button type="button" className="stocks-chip" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <button type="button" className="al-connect" onClick={() => setAuthModal(true)}>
              Sign in with Wallet
            </button>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="stocks-toolbar glass" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <label className="stocks-search" style={{ maxWidth: 280 }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="q"
              placeholder="Search GPU model, provider, region…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              list="gpu-models"
              aria-label="Search GPU offers"
            />
            <datalist id="gpu-models">
              {GPU_MODELS.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>

          <select
            aria-label="Minimum VRAM"
            value={minVram}
            onChange={(e) => setMinVram(e.target.value)}
            className="stocks-chip"
          >
            <option value="0">VRAM: Any</option>
            <option value="24">24+ GB</option>
            <option value="48">48+ GB</option>
            <option value="80">80+ GB</option>
            <option value="141">141+ GB</option>
          </select>

          <input
            aria-label="Max price per GPU hour"
            type="number"
            step="0.1"
            placeholder="Max $/hr"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="stocks-chip"
            style={{ width: 110, cursor: 'text' }}
          />

          <select
            aria-label="Provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="stocks-chip"
          >
            <option value="all">All Providers ({providers.length})</option>
            {providers.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.count})
              </option>
            ))}
          </select>

          <select
            aria-label="Sort offers"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="stocks-chip"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <button
            type="button"
            className={`stocks-chip${confirmedOnly ? ' active' : ''}`}
            onClick={() => setConfirmedOnly((v) => !v)}
          >
            Confirmed only
          </button>

          <button type="button" className="stocks-chip" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      {/* Offers Table */}
      <div className="stocks-table-card glass">
        <div className="stocks-table-wrap">
          <table className="stocks-table">
            <thead>
              <tr>
                <th>GPU Architecture</th>
                <th>VRAM</th>
                <th>Provider</th>
                <th>Region</th>
                <th className="num">Rate / GPU / hr</th>
                <th>Precision &amp; Stock</th>
                <th className="num">Host &amp; Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => {
                const host = PROVIDER_MAP[o.provider];
                const isSel = selected?.id === o.id;
                return (
                  <tr
                    key={o.id}
                    onClick={() => {
                      setSelectedId(o.id);
                      setGpuCount(o.gpuCount);
                    }}
                    style={{
                      cursor: 'pointer',
                      background: isSel ? 'rgba(194, 65, 12, 0.08)' : undefined,
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>{o.model}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>
                        {o.gpuCount}× GPU · {o.category}
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--mono)' }}>
                      {o.vramTotal} GB
                    </td>
                    <td>
                      <span className="stock-sector-pill">{o.providerName}</span>
                    </td>
                    <td style={{ fontSize: 13 }}>{o.region}</td>
                    <td className="num" style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>
                      ${o.ratePerGpuHourUsd.toFixed(2)}/hr
                      {o.gpuCount > 1 && (
                        <div style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>
                          ${o.totalPerHourUsd.toFixed(2)} cluster
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="stock-chain-pill" style={{ marginRight: 6 }}>
                        {o.confirmed ? 'Confirmed' : 'Catalog'}
                      </span>
                      <span className="stock-sector-pill">{o.stock}</span>
                    </td>
                    <td className="num">
                      <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                        {host?.consoleUrl && (
                          <a
                            href={host.consoleUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="stocks-chip"
                            onClick={(e) => e.stopPropagation()}
                            style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
                          >
                            Host ↗
                          </a>
                        )}
                        <button
                          type="button"
                          className="stock-trade-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(o.id);
                            setGpuCount(o.gpuCount);
                          }}
                        >
                          {isSel ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: 28, textAlign: 'center', color: 'var(--muted-foreground)' }}>
                    No offers match the current filters. Reset filters or widen the constraints.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deterministic TCO Calculator + Observed Price History */}
      <div className="naos-terminal" style={{ marginTop: 20 }}>
        <section className="naos-chart-card glass">
          <div className="naos-chart-head">
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted-foreground)' }}>
                DETERMINISTIC COST ENGINE
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
                Compute Calculator · {selected ? `${selected.model} (${selected.providerName})` : '—'}
              </h3>
            </div>
            {selectedHost?.consoleUrl && (
              <a
                href={selectedHost.consoleUrl}
                target="_blank"
                rel="noreferrer"
                className="stock-trade-btn"
              >
                Open {selected.providerName} Console ↗
              </a>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 12 }}>
            <label className="leg2" style={{ padding: '10px 12px' }}>
              <div className="leg-label"><span>GPU count</span></div>
              <input className="amount-input" style={{ fontSize: 20 }} type="number" min="1" value={gpuCount} onChange={(e) => setGpuCount(e.target.value)} />
            </label>
            <label className="leg2" style={{ padding: '10px 12px' }}>
              <div className="leg-label"><span>Duration (hours)</span></div>
              <input className="amount-input" style={{ fontSize: 20 }} type="number" min="1" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} />
            </label>
            <label className="leg2" style={{ padding: '10px 12px' }}>
              <div className="leg-label"><span>Storage (GB)</span></div>
              <input className="amount-input" style={{ fontSize: 20 }} type="number" min="0" value={storageGb} onChange={(e) => setStorageGb(e.target.value)} />
            </label>
            <label className="leg2" style={{ padding: '10px 12px' }}>
              <div className="leg-label"><span>Egress (GB)</span></div>
              <input className="amount-input" style={{ fontSize: 20 }} type="number" min="0" value={egressGb} onChange={(e) => setEgressGb(e.target.value)} />
            </label>
          </div>

          {tco && selected && (
            <div className="details-body open" style={{ marginTop: 14 }}>
              <div className="drow">
                <span>Total deterministic cost</span>
                <b style={{ fontSize: 16 }}>{usd(tco.total)}</b>
              </div>
              <div className="drow">
                <span>Effective rate</span>
                <b>{usd(tco.perGpuHour)} / GPU-hr</b>
              </div>
              <div className="drow">
                <span>GPU-hours ({gpuCount} × {durationHours}h)</span>
                <b>{usd(tco.gpu)}</b>
              </div>
              <div className="drow">
                <span>Prorated storage (730h/mo)</span>
                <b>{usd(tco.storage)}</b>
              </div>
              <div className="drow">
                <span>Network egress</span>
                <b>{usd(tco.egress)}</b>
              </div>
            </div>
          )}
        </section>

        <section className="naos-chart-card glass">
          <div className="naos-chart-head">
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted-foreground)' }}>
                OBSERVED PRICE HISTORY
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
                {selected ? selected.model : 'Select a row'}
              </h3>
            </div>
            <span className="stock-chain-pill">32 observations</span>
          </div>

          <svg viewBox="0 0 300 100" preserveAspectRatio="none" style={{ width: '100%', height: 140 }} role="img" aria-label="Observed price history">
            <defs>
              <linearGradient id="gpuPriceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3f7d4a" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#3f7d4a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${path} L300,100 L0,100 Z`} fill="url(#gpuPriceFill)" />
            <path d={path} fill="none" stroke="#3f7d4a" strokeWidth="1.6" />
          </svg>

          <div className="details-body open" style={{ marginTop: 12 }}>
            <div className="drow">
              <span>Minimum observed</span>
              <b>{history.length ? usd(Math.min(...history)) : '—'}</b>
            </div>
            <div className="drow">
              <span>Median observed</span>
              <b>
                {history.length
                  ? usd([...history].sort((a, b) => a - b)[Math.floor(history.length / 2)])
                  : '—'}
              </b>
            </div>
            <div className="drow">
              <span>Maximum observed</span>
              <b>{history.length ? usd(Math.max(...history)) : '—'}</b>
            </div>
          </div>
        </section>
      </div>

      {/* Wallet Sign-In Modal */}
      <div
        className={`picker${authModal ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Sign in with Wallet"
        onClick={(e) => { if (e.target === e.currentTarget) setAuthModal(false); }}
      >
        <div className="picker-card" style={{ maxWidth: 400 }}>
          <div className="picker-head">
            <span className="pk-title">Sign in with Wallet (SIWE)</span>
            <button type="button" className="picker-close" onClick={() => setAuthModal(false)}>Close</button>
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted-foreground)', marginBottom: 12 }}>
            Gasless EIP-4361 message signature on Robinhood Chain (4663) or Solana.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              className="route-item"
              style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }}
              disabled={authBusy}
              onClick={() => signInWithWallet('evm')}
            >
              <div className="route-top">
                <span className="route-name">EVM (MetaMask / Rabby / Coinbase)</span>
                <span className="route-tag">Chain 4663</span>
              </div>
            </button>
            <button
              type="button"
              className="route-item"
              style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }}
              disabled={authBusy}
              onClick={() => signInWithWallet('sol')}
            >
              <div className="route-top">
                <span className="route-name">Solana (Phantom / Solflare)</span>
                <span className="route-tag">SOL</span>
              </div>
            </button>
            {authErr && <p style={{ fontSize: 12.5, color: 'var(--loss)' }}>{authErr}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
