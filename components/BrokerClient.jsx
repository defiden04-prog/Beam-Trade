'use client';

import { useState } from 'react';
import { matchOffers, sizeWorkload } from '@/lib/tco';

const QUANTS = [
  { value: 'fp16', label: 'FP16 / BF16 · 2 bytes' },
  { value: 'int8', label: 'INT8 · 1 byte' },
  { value: 'int4', label: 'INT4 · 0.5 byte' },
  { value: 'fp32', label: 'FP32 · 4 bytes' },
];

const EXAMPLES = [
  {
    label: 'Run a 14B language model',
    set: { paramsB: 14, quant: 'int4', contextLen: 8192, maxBudget: '' },
  },
  {
    label: 'Train a FLUX LoRA under $5/hr',
    set: { paramsB: 12, quant: 'fp16', contextLen: 4096, maxBudget: '5' },
  },
  {
    label: 'Four H100 GPUs for 24 hours',
    set: { paramsB: 70, quant: 'fp16', contextLen: 16384, maxBudget: '' },
  },
];

export default function BrokerClient({ offers }) {
  const [paramsB, setParamsB] = useState(70);
  const [quant, setQuant] = useState('int4');
  const [contextLen, setContextLen] = useState(16384);
  const [maxBudget, setMaxBudget] = useState('');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);

  const evaluate = (e) => {
    e.preventDefault();
    const sizing = sizeWorkload({
      paramsB: Number(paramsB) || 1,
      quant,
      contextLen: Number(contextLen) || 2048,
    });
    const matches = matchOffers(
      offers,
      sizing.minVramGb,
      maxBudget === '' ? null : Number(maxBudget),
    );
    setResult({ sizing, matches: matches.slice(0, 5), total: matches.length });
  };

  const applyExample = (ex) => {
    setParamsB(ex.set.paramsB);
    setQuant(ex.set.quant);
    setContextLen(ex.set.contextLen);
    setMaxBudget(ex.set.maxBudget);
    setResult(null);
  };

  return (
    <div className="split" style={{ alignItems: 'start' }}>
      <div className="panel panel-pad">
        <div className="tool-pane-head">
          <div>
            <span className="eyebrow">Grounded Sizing</span>
            <h3 className="h3" style={{ marginTop: 8 }}>
              Workload parameters
            </h3>
          </div>
          <span className="pill pill-live">
            <span className="dot" /> Private session
          </span>
        </div>

        <div style={{ marginBottom: 18 }}>
          <span className="label">Example workload queries</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {EXAMPLES.map((ex) => (
              <button
                type="button"
                key={ex.label}
                className="btn btn-outline btn-sm"
                onClick={() => applyExample(ex)}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={evaluate}>
          <div className="field" style={{ marginBottom: 14 }}>
            <label className="label" htmlFor="question">
              Workload or hardware question
            </label>
            <textarea
              id="question"
              className="textarea"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Describe the workload in natural language. Structured fields below drive the deterministic sizing."
              style={{ minHeight: 90 }}
            />
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field">
              <label className="label" htmlFor="params">
                Model parameters (billions)
              </label>
              <input
                id="params"
                className="input"
                type="number"
                min="0.1"
                step="0.1"
                value={paramsB}
                onChange={(e) => setParamsB(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="quant">
                Precision
              </label>
              <select
                id="quant"
                className="select"
                value={quant}
                onChange={(e) => setQuant(e.target.value)}
              >
                {QUANTS.map((q) => (
                  <option key={q.value} value={q.value}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="ctx">
                Context length (tokens)
              </label>
              <input
                id="ctx"
                className="input"
                type="number"
                min="512"
                step="512"
                value={contextLen}
                onChange={(e) => setContextLen(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="budget">
                Max budget ($/hr, optional)
              </label>
              <input
                id="budget"
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="No limit"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary">
              Evaluate workload
            </button>
            <span className="body-sm muted">Public preview · 6 / 15m · $LTNS scales to 300</span>
          </div>
        </form>

        <div className="quote" style={{ marginTop: 18 }}>
          Private session mode: zero conversation storage, zero raw prompt
          logging, zero analytics. Sizing and matching run deterministically in
          application code, not in a language model.
        </div>
      </div>

      <div>
        {result ? (
          <>
            <div className="panel panel-emerald panel-pad" style={{ marginBottom: 16 }}>
              <div className="tool-pane-head">
                <div>
                  <span className="eyebrow">Minimum VRAM Requirement</span>
                  <div
                    className="amount"
                    style={{
                      fontFamily: 'var(--font-space)',
                      fontSize: '2.6rem',
                      fontWeight: 600,
                      letterSpacing: '-0.02em',
                      lineHeight: 1,
                      color: 'var(--green-highlight)',
                      marginTop: 8,
                    }}
                  >
                    {result.sizing.minVramGb} GB
                  </div>
                </div>
                <span className="pill">
                  {paramsB}B · {quant.toUpperCase()} · {(Number(contextLen) / 1024).toFixed(0)}K ctx
                </span>
              </div>

              <div className="result-box">
                <div className="result-line">
                  <span className="k">Model weights</span>
                  <span className="v">{result.sizing.weightsGb} GB</span>
                </div>
                <div className="result-line">
                  <span className="k">KV cache (est.)</span>
                  <span className="v">{result.sizing.kvCacheGb} GB</span>
                </div>
                <div className="result-line">
                  <span className="k">Activations</span>
                  <span className="v">{result.sizing.activationGb} GB</span>
                </div>
                <div className="result-line">
                  <span className="k">Runtime overhead</span>
                  <span className="v">{result.sizing.overheadGb} GB</span>
                </div>
              </div>
            </div>

            <div className="panel panel-pad">
              <div className="tool-pane-head">
                <div>
                  <span className="eyebrow">Ranked Matches</span>
                  <h3 className="h3" style={{ marginTop: 8 }}>
                    {result.total} live offers fit
                  </h3>
                </div>
                <span className="pill pill-live">
                  <span className="dot" /> Cheapest first
                </span>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>GPU</th>
                      <th>VRAM</th>
                      <th>Provider</th>
                      <th>$/GPU/hr</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.matches.map((o) => (
                      <tr key={o.id}>
                        <td className="cell-model">
                          {o.model}
                          <small>
                            {o.gpuCount}x · {o.category}
                          </small>
                        </td>
                        <td>{o.vramTotal} GB</td>
                        <td className="cell-provider">{o.providerName}</td>
                        <td className="cell-price">${o.ratePerGpuHourUsd.toFixed(2)}</td>
                        <td>
                          {o.confirmed ? (
                            <span className="pill pill-confirmed">Confirmed</span>
                          ) : (
                            <span className="pill pill-catalog">Catalog</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {result.matches.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
                          No offers satisfy {result.sizing.minVramGb} GB at the current
                          budget. Raise the budget or reduce precision.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>

              <p className="body-sm" style={{ marginTop: 14, color: 'var(--text-muted)' }}>
                Estimates are deterministic and conservative. Verify final VRAM and
                throughput on the provider console before provisioning.
              </p>
            </div>
          </>
        ) : (
          <div className="panel panel-pad" style={{ minHeight: 320 }}>
            <span className="eyebrow">Awaiting evaluation</span>
            <h3 className="h3" style={{ marginTop: 10 }}>
              Grounded hardware sizing
            </h3>
            <p className="body-sm" style={{ marginTop: 10 }}>
              Enter model size, precision, and context length, then evaluate. The
              broker computes minimum VRAM, breaks it down by weights, KV cache,
              activations, and overhead, then ranks live inventory against that
              requirement.
            </p>

            <div className="steps" style={{ marginTop: 18 }}>
              <div className="step">
                <h3>Weights</h3>
                <p>parameters × bytes-per-parameter for the selected precision.</p>
              </div>
              <div className="step">
                <h3>KV cache</h3>
                <p>Context length scaled by parameter count and precision.</p>
              </div>
              <div className="step">
                <h3>Match</h3>
                <p>Only offers with enough total VRAM qualify, then sorted by rate.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
