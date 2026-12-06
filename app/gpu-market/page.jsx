import Link from 'next/link';
import { STATS } from '@/lib/site';
import { PROVIDERS } from '@/lib/providers';
import { OFFERS } from '@/lib/offers';
import MarketExplorer from '@/components/MarketExplorer';
import LiveClock from '@/components/LiveClock';
import { LightTheme } from '@/components/AppLight';

export const metadata = {
  title: 'GPU Market | Beam',
  description:
    'Normalized multi-cloud GPU index with deterministic TCO across eight connected provider networks.',
};

export default function GpuMarketPage() {
  return (
    <div className="app-light">
      <LightTheme />
      <div className="app-main">
        <div className="page-head">
          <div>
            <h1 className="page-title">GPU Market</h1>
            <p className="page-sub">
              Global compute. One view. Every offer is normalized to USD per GPU-hour across{' '}
              {STATS.providers} connected clouds — backed by post-quantum cryptography with SHA-256
              remaining unbreakable forever.
            </p>
          </div>
          <Link href="/desk" className="al-connect">
            Private Compute Desk →
          </Link>
        </div>

        <section className="stocks-stats" aria-label="GPU market overview">
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Connected Providers</div>
            <div className="stocks-stat-val">{STATS.providers} / {STATS.providers}</div>
            <div className="stocks-stat-sub">Live normalized feeds</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Current Offers</div>
            <div className="stocks-stat-val">{STATS.currentOffers} / {STATS.offers}</div>
            <div className="stocks-stat-sub">Confirmed &amp; catalog</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">GPU Architectures</div>
            <div className="stocks-stat-val">{STATS.architectures}</div>
            <div className="stocks-stat-sub">H200 · H100 · B200 · A100</div>
          </div>
          <div className="stocks-stat-card glass">
            <div className="stocks-stat-label">Last Sync</div>
            <div className="stocks-stat-val" style={{ fontSize: 16, paddingTop: 4 }}>
              <LiveClock />
            </div>
            <div className="stocks-stat-sub">Deterministic TCO</div>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {PROVIDERS.map((p) => (
            <a
              href={p.consoleUrl}
              target="_blank"
              rel="noreferrer"
              className="stocks-chip"
              key={p.slug}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
            >
              <span className="dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} />
              {p.name} · {p.count} ↗
            </a>
          ))}
        </div>

        <MarketExplorer offers={OFFERS} providers={PROVIDERS} />
      </div>
    </div>
  );
}
