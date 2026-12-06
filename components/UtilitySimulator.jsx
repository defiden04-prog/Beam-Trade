'use client';

import { useMemo, useState } from 'react';
import { usd } from '@/lib/tco';

const TIERS = [
  { no: '00', name: 'Open Access', hold: 0, fee: 1.0, broker: '30 / 15m', rpm: '60 RPM' },
  { no: '01', name: 'Verified Holder', hold: 100000, fee: 0.75, broker: '75 / 15m', rpm: '150 RPM' },
  { no: '02', name: 'Priority Desk', hold: 1000000, fee: 0.5, broker: '150 / 15m', rpm: '300 RPM' },
  { no: '03', name: 'Institutional', hold: 5000000, fee: 0.0, broker: '300 / 15m', rpm: '600 RPM' },
];

const RAILS = [
  { value: 'usdg', label: 'USDG · Robinhood Chain · 4663' },
  { value: 'ltns', label: '$LTNS · Robinhood Chain · 4663' },
  { value: 'eth', label: 'ETH · Robinhood Chain · 4663' },
];

export default function UtilitySimulator() {
  const [tierIndex, setTierIndex] = useState(1);
  const [allocation, setAllocation] = useState(12000);
  const [rail, setRail] = useState('usdg');

  const tier = TIERS[tierIndex];

  const result = useMemo(() => {
    const amount = Number(allocation) || 0;
    const ltnsRebate = rail === 'ltns' ? 0.15 : 0;
    const effectiveFee = Math.max(0, tier.fee - ltnsRebate);
    const baseFee = amount * 0.01;
    const fee = amount * (effectiveFee / 100);
    return {
      baseFee,
      fee,
      saved: Math.max(0, baseFee - fee),
      effectiveFee,
    };
  }, [allocation, rail, tier]);

  return (
    <div className="tool-grid">
      <div className="tool-pane">
        <div className="tool-pane-head">
          <div>
            <span className="eyebrow">Deterministic Fee Simulator</span>
            <h3 className="h3" style={{ marginTop: 8 }}>
              Cluster allocation
            </h3>
          </div>
          <span className="pill">Preview</span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {TIERS.map((t, i) => (
            <button
              type="button"
              key={t.no}
              className={`btn btn-sm ${i === tierIndex ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setTierIndex(i)}
            >
              Tier {t.no}
            </button>
          ))}
        </div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label className="label" htmlFor="allocation">
            Cluster allocation (USD)
          </label>
          <input
            id="allocation"
            className="input"
            type="number"
            min="0"
            step="100"
            value={allocation}
            onChange={(e) => setAllocation(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="rail-sim">
            Settlement rail
          </label>
          <select
            id="rail-sim"
            className="select"
            value={rail}
            onChange={(e) => setRail(e.target.value)}
          >
            {RAILS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <p className="body-sm" style={{ marginTop: 14, color: 'var(--text-muted)' }}>
          Settling in $LTNS grants an additional 0.15% rebate on top of holder tier
          standing. Fee math uses integer micro-USD precision.
        </p>
      </div>

      <div className="tool-pane">
        <div className="tool-pane-head">
          <div>
            <span className="eyebrow">{tier.no} · {tier.name}</span>
            <h3 className="h3" style={{ marginTop: 8 }}>
              Effective terms
            </h3>
          </div>
          <span className="pill pill-live">
            <span className="dot" /> {tier.hold.toLocaleString()} $LTNS
          </span>
        </div>

        <div className="result-box" style={{ marginTop: 0 }}>
          <div className="result-total">
            <div>
              <span className="label">Effective OTC fee</span>
              <div className="amount">{result.effectiveFee.toFixed(2)}%</div>
            </div>
            <span className="pill">{usd(result.fee)} on {usd(Number(allocation) || 0)}</span>
          </div>
          <div className="result-line">
            <span className="k">Baseline fee (1.00%)</span>
            <span className="v">{usd(result.baseFee)}</span>
          </div>
          <div className="result-line">
            <span className="k">Fee rebate saved</span>
            <span className="v">{usd(result.saved)}</span>
          </div>
          <div className="result-line">
            <span className="k">AI Broker quota</span>
            <span className="v">{tier.broker}</span>
          </div>
          <div className="result-line">
            <span className="k">Agent API throughput</span>
            <span className="v">{tier.rpm}</span>
          </div>
          <div className="result-line">
            <span className="k">$LTNS settlement rebate</span>
            <span className="v">{rail === 'ltns' ? '−0.15%' : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
