'use client';

import { useEffect, useMemo, useState } from 'react';
import { SITE } from '@/lib/site';

const QUESTS = [
  { id: 'follow', title: 'Follow', pts: 100, href: SITE.x, mode: 'confirm' },
  { id: 'like', title: 'Like', pts: 50, href: SITE.x, mode: 'confirm' },
  { id: 'quote', title: 'Quote', pts: 200, href: SITE.x, mode: 'submit' },
  { id: 'reply', title: 'Reply', pts: 150, href: SITE.x, mode: 'submit' },
  { id: 'wallet', title: 'Wallet', pts: 100, mode: 'wallet' },
  { id: 'post', title: 'Post', pts: 300, href: SITE.x, mode: 'submit' },
];

export default function EarlyClient() {
  const [tab, setTab] = useState('tasks');
  const [handle, setHandle] = useState('');
  const [connectedHandle, setConnectedHandle] = useState('');
  const [walletAddr, setWalletAddr] = useState('');
  const [completed, setCompleted] = useState({});
  const [proofUrl, setProofUrl] = useState({});
  const [activeSubmit, setActiveSubmit] = useState(null);
  const [showCard, setShowCard] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [clock, setClock] = useState('--:--:--');
  const [collab, setCollab] = useState({ project: '', handle: '', size: '', link: '', note: '' });
  const [collabSent, setCollabSent] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);
  const [claimedUsd, setClaimedUsd] = useState(45000);
  const POOL_MAX = 250000;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('beam_early_v1') || '{}');
      if (saved.connectedHandle) setConnectedHandle(saved.connectedHandle);
      if (saved.walletAddr) setWalletAddr(saved.walletAddr);
      if (saved.completed) setCompleted(saved.completed);
      if (typeof saved.claimedUsd === 'number' && saved.claimedUsd >= 45000) {
        setClaimedUsd(Math.min(POOL_MAX, saved.claimedUsd));
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'beam_early_v1',
        JSON.stringify({ connectedHandle, walletAddr, completed, claimedUsd })
      );
    } catch {}
  }, [connectedHandle, walletAddr, completed, claimedUsd]);

  // Alternate background every 30 seconds
  useEffect(() => {
    const bgId = setInterval(() => {
      setBgIndex((i) => (i === 0 ? 1 : 0));
    }, 30_000);
    return () => clearInterval(bgId);
  }, []);

  // Increase claimed pool by $100-$500 every 2 minutes
  useEffect(() => {
    const poolId = setInterval(() => {
      const delta = 100 + Math.floor(Math.random() * 401); // 100..500
      setClaimedUsd((prev) => Math.min(POOL_MAX, prev + delta));
    }, 120_000);
    return () => clearInterval(poolId);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setUTCHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setClock(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const totalPts = useMemo(
    () => QUESTS.reduce((sum, q) => sum + (completed[q.id] ? q.pts : 0), 0),
    [completed]
  );
  const doneCount = useMemo(
    () => QUESTS.filter((q) => Boolean(completed[q.id])).length,
    [completed]
  );
  const allDone = doneCount === QUESTS.length;
  const wave1 = Math.min(totalPts, 300);
  const wave2 = Math.max(0, totalPts - 300);
  const refSlug = (connectedHandle || 'beam').replace(/^@/, '');
  const refUrl = `https://beamtrade.fun/early?ref=${encodeURIComponent(refSlug)}`;

  function connectHandle(e) {
    e.preventDefault();
    const clean = handle.trim().replace(/^@+/, '');
    if (!clean) return;
    setConnectedHandle(`@${clean}`);
    setHandle('');
  }

  function completeQuest(id) {
    setCompleted((prev) => ({ ...prev, [id]: true }));
    setActiveSubmit(null);
  }

  function copyText(text, setter) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setter(true);
    setTimeout(() => setter(false), 1800);
  }

  const poolPct = Math.min(100, Math.round((claimedUsd / POOL_MAX) * 1000) / 10);

  return (
    <div className="early-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="early-bg-layer"
        style={{ backgroundImage: "url('/early-bg.jpg')", opacity: bgIndex === 0 ? 1 : 0 }}
        aria-hidden="true"
      />
      <div
        className="early-bg-layer"
        style={{ backgroundImage: "url('/early-bg-2.jpg')", opacity: bgIndex === 1 ? 1 : 0 }}
        aria-hidden="true"
      />
      <div className="early-bg-vignette" aria-hidden="true" />

      <div className="early-wrap" style={{ width: '100%', maxWidth: 520 }}>
        {/* Header Row: Brand + Countdown */}
        <div className="early-top" style={{ padding: '0 4px' }}>
          <div className="early-brand">
            <img src="/beam-logo.webp" alt="Beam" width={26} height={21} style={{ borderRadius: 6 }} />
            <span>BEAM — EARLY</span>
          </div>
          <div className="early-clock">{clock}</div>
        </div>

        {/* $250,000 Pool Progress Bar */}
        <div className="early-glass" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'rgba(255,255,255,0.78)' }}>
              EARLY POOL CLAIMED
            </span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>
              <b>${claimedUsd.toLocaleString('en-US')}</b>{' '}
              <span style={{ color: 'rgba(255,255,255,0.65)' }}>/ ${POOL_MAX.toLocaleString('en-US')} ({poolPct}%)</span>
            </span>
          </div>
          <div className="early-progress-track" role="progressbar" aria-valuenow={claimedUsd} aria-valuemin={0} aria-valuemax={POOL_MAX}>
            <div className="early-progress-fill" style={{ width: `${poolPct}%` }} />
          </div>
        </div>

        {/* Handle + Connect X */}
        <div className="early-glass" style={{ padding: 16 }}>
          <form onSubmit={connectHandle} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>
              Handle @
            </span>
            <input
              className="early-input"
              style={{ height: 38 }}
              placeholder={connectedHandle ? connectedHandle.replace('@', '') : 'yourhandle'}
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              aria-label="X Handle"
            />
            <button type="submit" className="early-btn primary" style={{ height: 38 }}>
              Enter
            </button>
            <a href={SITE.x} target="_blank" rel="noreferrer" className="early-btn" style={{ height: 38 }}>
              Connect X
            </a>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,0.82)' }}>
            <span>Wave I — <b>{wave1}</b></span>
            <span>Wave II — <b>{wave2}</b></span>
            <span>{totalPts} · <button type="button" onClick={() => setShowCard((v) => !v)} style={{ background: 'none', border: 0, color: '#fff', textDecoration: 'underline', cursor: 'pointer', font: 'inherit', padding: 0 }}>{showCard ? 'Hide card' : 'View card'}</button></span>
          </div>
        </div>

        {/* Shareable Card */}
        {showCard && (
          <div className="early-glass" style={{ textAlign: 'center', padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '.08em' }}>YOUR CARD</span>
              <span className="early-pts">{totalPts}</span>
            </div>
            <img src="/beam-logo.webp" alt="Beam" width={48} height={38} style={{ margin: '0 auto 8px', borderRadius: 10 }} />
            <div style={{ fontSize: 20, fontWeight: 600 }}>{connectedHandle || '@beam_early'}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
              Post-Quantum Cryptography · SHA-256 remaining unbreakable forever
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
              <button
                type="button"
                className="early-btn primary"
                onClick={() => copyText(`Beam Early Card — ${connectedHandle || '@beam'} · ${totalPts} pts · ${refUrl}`, setCopiedCard)}
              >
                {copiedCard ? 'Copied!' : 'Copy card'}
              </button>
              <a
                href={`https://x.com/intent/tweet?text=${encodeURIComponent(`Claimed my Beam Early card (${totalPts} pts) on ${refUrl}`)}`}
                target="_blank"
                rel="noreferrer"
                className="early-btn"
              >
                Share on X
              </a>
            </div>
          </div>
        )}

        {/* Tasks / Collab Switcher + Content */}
        <div className="early-glass" style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            <button type="button" className={`early-btn${tab === 'tasks' ? ' primary' : ''}`} onClick={() => setTab('tasks')} style={{ height: 32 }}>
              Tasks
            </button>
            <button type="button" className={`early-btn${tab === 'collab' ? ' primary' : ''}`} onClick={() => setTab('collab')} style={{ height: 32 }}>
              Collab
            </button>
          </div>

          {tab === 'tasks' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {QUESTS.map((q) => {
                const isDone = Boolean(completed[q.id]);
                return (
                  <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="early-task-row" style={{ padding: '10px 12px' }}>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{q.title}</span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {q.href && !isDone && (
                          <a href={q.href} target="_blank" rel="noreferrer" className="early-btn" style={{ height: 30, padding: '0 12px', fontSize: 12 }}>
                            Open
                          </a>
                        )}
                        {isDone ? (
                          <span className="early-btn done" style={{ height: 30, padding: '0 12px', fontSize: 12 }}>Done</span>
                        ) : q.mode === 'confirm' ? (
                          <button type="button" className="early-btn primary" style={{ height: 30, padding: '0 12px', fontSize: 12 }} onClick={() => completeQuest(q.id)}>
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="early-btn primary"
                            style={{ height: 30, padding: '0 12px', fontSize: 12 }}
                            onClick={() => setActiveSubmit(activeSubmit === q.id ? null : q.id)}
                          >
                            Submit
                          </button>
                        )}
                        <span className="early-pts" style={{ minWidth: 42, textAlign: 'center' }}>{q.pts}</span>
                      </div>
                    </div>
                    {activeSubmit === q.id && !isDone && (
                      <div style={{ display: 'flex', gap: 6, padding: '0 2px' }}>
                        <input
                          className="early-input"
                          style={{ height: 36 }}
                          placeholder={q.mode === 'wallet' ? 'SOL or EVM wallet address' : 'Post / reply URL'}
                          value={q.mode === 'wallet' ? walletAddr : (proofUrl[q.id] || '')}
                          onChange={(e) =>
                            q.mode === 'wallet'
                              ? setWalletAddr(e.target.value)
                              : setProofUrl((p) => ({ ...p, [q.id]: e.target.value }))
                          }
                        />
                        <button type="button" className="early-btn primary" style={{ height: 36 }} onClick={() => completeQuest(q.id)}>
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              {allDone ? (
                <a
                  href="https://scancash.fun"
                  target="_blank"
                  rel="noreferrer"
                  className="early-btn primary"
                  style={{ width: '100%', height: 42, marginTop: 6, fontWeight: 600 }}
                >
                  Claim Reward →
                </a>
              ) : (
                <div style={{ textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 4 }}>
                  Complete all tasks ({doneCount}/{QUESTS.length}) to unlock Claim Reward
                </div>
              )}
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.72)', marginBottom: 10 }}>
                Collab communities · projects · builders
              </div>
              {collabSent ? (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="early-btn done">Sent ✓</span>
                  <button type="button" className="early-btn" onClick={() => setCollabSent(false)}>← Back</button>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setCollabSent(true); }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input className="early-input" style={{ height: 38 }} placeholder="Project" value={collab.project} onChange={(e) => setCollab({ ...collab, project: e.target.value })} required />
                  <input className="early-input" style={{ height: 38 }} placeholder="X @" value={collab.handle} onChange={(e) => setCollab({ ...collab, handle: e.target.value })} required />
                  <input className="early-input" style={{ height: 38 }} placeholder="Size" value={collab.size} onChange={(e) => setCollab({ ...collab, size: e.target.value })} />
                  <input className="early-input" style={{ height: 38 }} placeholder="Link" value={collab.link} onChange={(e) => setCollab({ ...collab, link: e.target.value })} />
                  <input className="early-input" style={{ height: 38 }} placeholder="Note" value={collab.note} onChange={(e) => setCollab({ ...collab, note: e.target.value })} />
                  <button type="submit" className="early-btn primary">Send</button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Referral Link + @beamtrade */}
        <div className="early-glass" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>Your link · 0 invited · +100 each</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'rgba(255,255,255,0.7)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{refUrl}</div>
          </div>
          <button type="button" className="early-btn primary" style={{ height: 32 }} onClick={() => copyText(refUrl, setCopiedRef)}>
            {copiedRef ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div style={{ textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
          <a href={SITE.x} target="_blank" rel="noreferrer">@beamtrade</a>
        </div>
      </div>
    </div>
  );
}
