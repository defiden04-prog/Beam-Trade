'use client';

import { useRef, useState } from 'react';
import { usd } from '@/lib/tco';

const RAILS = [
  '$LTNS · Robinhood Chain · 4663',
  'USDG · Robinhood Chain · 4663',
  'ETH · Robinhood Chain · 4663',
  'USD · Upstream host console',
];

const TIERS = [
  ['TIER 00', 'Open Access', '0 $LTNS', 'Standard queue', '1.00%'],
  ['TIER 01', 'Verified Holder', '100,000 $LTNS', 'Priority batch', '0.75%'],
  ['TIER 02', 'Priority Desk', '1,000,000 $LTNS', 'Dedicated sourcing', '0.50%'],
  ['TIER 03', 'Institutional Clearing', '5,000,000 $LTNS', 'Direct allocation', '0.00%'],
];

const toB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
};

export default function DeskClient() {
  const [workload, setWorkload] = useState('8 × H100 SXM · 72h training run');
  const [gpuCount, setGpuCount] = useState(8);
  const [hours, setHours] = useState(72);
  const [budget, setBudget] = useState(18000);
  const [region, setRegion] = useState('US / EU');
  const [rail, setRail] = useState(RAILS[0]);
  const [notes, setNotes] = useState('');
  const [envelope, setEnvelope] = useState(null);
  const [revealed, setRevealed] = useState(null);
  const [busy, setBusy] = useState(false);
  const keyRef = useRef(null);

  const seal = async (e) => {
    e.preventDefault();
    setBusy(true);
    setRevealed(null);
    try {
      const id = crypto.randomUUID();
      const payload = {
        workload,
        gpuCount: Number(gpuCount),
        durationHours: Number(hours),
        budgetCeilingUsd: Number(budget),
        region,
        settlementRail: rail,
        notes,
        sealedAt: new Date().toISOString(),
      };
      const key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt'],
      );
      keyRef.current = key;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const aad = new TextEncoder().encode(`desk:${id}`);
      const data = new TextEncoder().encode(JSON.stringify(payload));
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, data);
      const rawKey = await crypto.subtle.exportKey('raw', key);
      const digest = await crypto.subtle.digest('SHA-256', rawKey);
      const fingerprint = [...new Uint8Array(digest)]
        .slice(0, 8)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(':');
      setEnvelope({
        id,
        createdAt: payload.sealedAt,
        iv: toB64(iv),
        ciphertext: toB64(ct),
        fingerprint,
        bytes: ct.byteLength,
        publicMeta: {
          gpuCount: Number(gpuCount),
          durationHours: Number(hours),
          region,
          settlementRail: rail,
        },
      });
    } finally {
      setBusy(false);
    }
  };

  const reveal = async () => {
    if (!envelope || !keyRef.current) return;
    try {
      const raw = atob(envelope.ciphertext);
      const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
      const iv = Uint8Array.from(atob(envelope.iv), (c) => c.charCodeAt(0));
      const aad = new TextEncoder().encode(`desk:${envelope.id}`);
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv, additionalData: aad },
        keyRef.current,
        bytes,
      );
      setRevealed(JSON.parse(new TextDecoder().decode(plain)));
    } catch {
      setRevealed({ error: 'Decryption failed — sealed envelope is bound to this page session.' });
    }
  };

  const wipe = () => {
    keyRef.current = null;
    setEnvelope(null);
    setRevealed(null);
  };

  return (
    <div className="split" style={{ alignItems: 'start' }}>
      <div>
        <div className="panel panel-pad" style={{ marginBottom: 16 }}>
          <div className="tool-pane-head">
            <div>
              <span className="eyebrow">Step 01 / Sealed Submission</span>
              <h3 className="h3" style={{ marginTop: 8 }}>
                Confidential procurement request
              </h3>
            </div>
            <span className="pill pill-live">
              <span className="dot" /> AES-256-GCM
            </span>
          </div>

          <form onSubmit={seal}>
            <div className="field" style={{ marginBottom: 14 }}>
              <label className="label" htmlFor="workload">
                Workload profile
              </label>
              <input
                id="workload"
                className="input"
                value={workload}
                onChange={(e) => setWorkload(e.target.value)}
                placeholder="e.g. 8 × H100 SXM · 72h training run"
                required
              />
            </div>

            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="field">
                <label className="label" htmlFor="gpus">
                  GPU count
                </label>
                <input
                  id="gpus"
                  className="input"
                  type="number"
                  min="1"
                  value={gpuCount}
                  onChange={(e) => setGpuCount(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="hours">
                  Duration (hours)
                </label>
                <input
                  id="hours"
                  className="input"
                  type="number"
                  min="1"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="budget">
                  Budget ceiling (USD, sealed)
                </label>
                <input
                  id="budget"
                  className="input"
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="region">
                  Preferred region
                </label>
                <input
                  id="region"
                  className="input"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
            </div>

            <div className="field" style={{ marginBottom: 14 }}>
              <label className="label" htmlFor="rail">
                Settlement rail
              </label>
              <select
                id="rail"
                className="select"
                value={rail}
                onChange={(e) => setRail(e.target.value)}
              >
                {RAILS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ marginBottom: 18 }}>
              <label className="label" htmlFor="notes">
                Workload notes (sealed)
              </label>
              <textarea
                id="notes"
                className="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Model family, framework, interconnect requirements, deadline…"
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Sealing…' : 'Seal & submit request'}
              </button>
              <button type="button" className="btn btn-outline" onClick={wipe}>
                Wipe session key
              </button>
              <span className="body-sm muted">
                Estimated ceiling: {usd(Number(budget) || 0)}
              </span>
            </div>
          </form>

          <p className="body-sm" style={{ marginTop: 16, color: 'var(--text-muted)' }}>
            Budgets and notes are encrypted in this browser before submission.
            Plaintext never leaves the page. The demo key is held in memory only
            and is destroyed when you wipe the session or reload.
          </p>
        </div>

        {envelope ? (
          <div className="panel panel-pad">
            <div className="tool-pane-head">
              <div>
                <span className="eyebrow">Sealed Envelope</span>
                <h3 className="h3" style={{ marginTop: 8 }}>
                  Ciphertext-only payload
                </h3>
              </div>
              <span className="pill">{envelope.bytes} bytes</span>
            </div>

            <div className="result-box" style={{ marginTop: 0 }}>
              <div className="result-line">
                <span className="k">Record ID</span>
                <span className="v" style={{ fontSize: 10.5 }}>{envelope.id}</span>
              </div>
              <div className="result-line">
                <span className="k">AAD binding</span>
                <span className="v">desk:{envelope.id.slice(0, 8)}…</span>
              </div>
              <div className="result-line">
                <span className="k">IV (base64)</span>
                <span className="v" style={{ fontSize: 10.5 }}>{envelope.iv}</span>
              </div>
              <div className="result-line">
                <span className="k">Key fingerprint</span>
                <span className="v" style={{ fontSize: 10.5 }}>{envelope.fingerprint}</span>
              </div>
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label className="label">Ciphertext</label>
              <pre
                className="code-block"
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', marginTop: 6 }}
              >
                {envelope.ciphertext}
              </pre>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-outline" onClick={reveal}>
                Decrypt in-page proof
              </button>
              <span className="pill pill-muted">Public metadata only on server</span>
            </div>

            {revealed ? (
              <pre className="code-block" style={{ marginTop: 14 }}>
                {JSON.stringify(revealed, null, 2)}
              </pre>
            ) : null}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
              {Object.entries(envelope.publicMeta).map(([k, v]) => (
                <span className="pill" key={k}>
                  {k}: {String(v)}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <aside>
        <div className="panel panel-emerald panel-pad" style={{ marginBottom: 16 }}>
          <span className="eyebrow">$LTNS Procurement Standing · Robinhood Chain (4663)</span>
          <p className="body-sm" style={{ marginTop: 10 }}>
            Open access. Connect a wallet to verify on-chain $LTNS holdings and
            unlock priority routing and OTC fee rebates.
          </p>

          <div className="result-box" style={{ marginTop: 16 }}>
            <div className="result-line">
              <span className="k">Operator queue</span>
              <span className="v">Standard queue</span>
            </div>
            <div className="result-line">
              <span className="k">Effective OTC fee</span>
              <span className="v">0.85% (was 1.00%)</span>
            </div>
            <div className="result-line">
              <span className="k">Settlement rail</span>
              <span className="v">$LTNS · 4663</span>
            </div>
            <div className="result-line">
              <span className="k">Next tier unlock</span>
              <span className="v">100,000 $LTNS</span>
            </div>
          </div>

          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" className="btn btn-primary btn-block">
              Connect EVM wallet
            </button>
            <a href="/market" className="btn btn-outline btn-block">
              Browse public market instead
            </a>
          </div>
        </div>

        <div className="panel panel-pad">
          <span className="eyebrow">Tier Schedule</span>
          <div className="table-wrap" style={{ marginTop: 14 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Hold</th>
                  <th>Queue</th>
                  <th>OTC fee</th>
                </tr>
              </thead>
              <tbody>
                {TIERS.map(([tier, name, hold, queue, fee]) => (
                  <tr key={tier}>
                    <td className="cell-model">
                      {tier}
                      <small>{name}</small>
                    </td>
                    <td>{hold}</td>
                    <td>{queue}</td>
                    <td className="cell-price">{fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="quote" style={{ marginTop: 16 }}>
            Never upload model weights, datasets, private keys, or identity
            documents. Desk operators source verified provider offers but cannot
            read your sealed commercial ceiling.
          </div>
        </div>
      </aside>
    </div>
  );
}
