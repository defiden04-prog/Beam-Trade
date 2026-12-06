import Link from 'next/link';
import { SITE, STATS } from '@/lib/site';
import { PROVIDERS } from '@/lib/providers';
import { OFFERS } from '@/lib/offers';
import { SectionHeading } from '@/components/ui';
import LiveClock from '@/components/LiveClock';
import CopyButton from '@/components/CopyButton';
import HeroPixelCanvas from '@/components/HeroPixelCanvas';

const INDEX_LINKS = [
  { href: '/gpu-market', num: '01', title: 'GPU Market', sub: 'Multi-cloud index' },
  { href: '/stocks', num: '02', title: 'Stocks', sub: 'HyperDex RWA' },
  { href: '/swap', num: '03', title: 'Swap', sub: 'Naos routing' },
  { href: '/market', num: '04', title: 'Markets', sub: 'Crypto & Quantum' },
  { href: '/early', num: '05', title: 'Early', sub: '$250k pool' },
  { href: '/desk', num: '06', title: 'Private Desk', sub: 'Encrypted budgets' },
];

const FEATURES = [
  {
    title: 'Multi-Cloud Normalization',
    body: 'Eight provider adapters collapse mixed instance types, GPU generations, and pricing units into one comparable schema.',
  },
  {
    title: 'Deterministic TCO Engine',
    body: 'GPU-hours, 730-hour prorated storage, egress, and surcharges resolve into a single integer-cents total.',
  },
  {
    title: 'Client-Sealed Budget Ceilings',
    body: 'Procurement budgets and workload notes are sealed with AES-256-GCM in the browser before they leave the page.',
  },
  {
    title: 'Grounded AI Compute Broker',
    body: 'VRAM sizing runs on deterministic math, then ranks live inventory. No hallucinated hardware recommendations.',
  },
  {
    title: 'Autonomous Agent API & MCP',
    body: 'Read-only endpoints and a stdio MCP server let agents discover capacity without any ability to spend funds.',
  },
  {
    title: 'Robinhood Chain & $LTNS Standing',
    body: 'Verified on-chain balances unlock priority desk routing, fee rebates, and higher agent throughput.',
  },
];

const TIERS = [
  {
    name: 'Blackwell & Hopper Frontier',
    models: 'B200 · H200 · H100 · MI300X',
    range: '$2.15 – $9.40 / GPU / hr',
    use: 'Large-scale pretraining, frontier inference, and HPC clusters.',
  },
  {
    name: 'High-Memory Instinct & Ampere',
    models: 'A100 80GB · A100 40GB · A800',
    range: '$0.57 – $1.29 / GPU / hr',
    use: 'Fine-tuning, long-context inference, and batch processing.',
  },
  {
    name: 'Enterprise Ada Workstation',
    models: 'L40S · RTX 6000 Ada · A6000 · A40',
    range: '$0.20 – $0.97 / GPU / hr',
    use: 'Multi-tenant inference, rendering, and virtual workstations.',
  },
  {
    name: 'High-Efficiency Prosumer & Inference',
    models: 'RTX 4090 · RTX 3090 · L4 · A5000',
    range: '$0.11 – $0.95 / GPU / hr',
    use: 'Cost-sensitive inference, LoRA training, and dev environments.',
  },
];

const SECURITY = [
  {
    title: 'Client-Sealed Field Encryption',
    body: 'Desk budgets, ceilings, and workload notes are encrypted in-browser with a record-bound key. Plaintext never reaches the server.',
  },
  {
    title: 'Zero-Persistence Broker Sessions',
    body: 'Broker queries are not written to the database, not logged as raw prompts, and not tied to analytics.',
  },
  {
    title: 'Replay-Proof Wallet Isolation',
    body: 'Single-use SIWE nonces and record-bound AAD prevent session replay and ciphertext transplantation across records.',
  },
];

const PHASES = [
  ['PHASE 01', 'Multi-Cloud Index & TCO Engine', 'Operational', 'Live price normalization and the deterministic compute calculator.'],
  ['PHASE 02', 'SIWE, $LTNS Utility & Agent API', 'Operational', 'Encrypted desk, verified holder tiers, and read-only agent endpoints.'],
  ['PHASE 03', 'Provisioning & Chain Settlement', 'In development', 'Direct sub-account provisioning and programmable settlement.'],
  ['PHASE 04', 'Hardware-Attested Confidential GPUs', 'Research', 'Remote attestation and cryptographic compute receipts.'],
];

const FAQS = [
  ['How do users rent and pay for GPU compute through Beam Trade today?', 'Beam Trade normalizes live offers and routes users to upstream provider consoles. Payment stays with the provider; the platform never takes custody of funds. The Private Compute Desk coordinates operator-curated quotes for multi-node workloads.'],
  ['Why does Beam Trade separate Confirmed Offers from Catalog Starting Rates?', 'A confirmed offer is a verified, currently rentable machine bundle with a real rate. A catalog starting rate is a provider floor price that may not reflect stock, region, or full instance cost. Mixing them would produce misleading comparisons.'],
  ['How are Private Compute Desk budgets and workload notes protected?', 'They are sealed in the browser with WebCrypto AES-256-GCM using an HKDF-derived, record-bound key. The server stores only ciphertext and public metadata; plaintext never leaves the page.'],
  ['How does $LTNS integrate with Robinhood Chain sign-in and platform utility?', 'Sessions use gasless EIP-4361 Sign-In with Ethereum on Chain ID 4663. Live balanceOf state unlocks priority desk queues, OTC coordination fee rebates, and higher Agent API throughput.'],
  ['Can autonomous AI agents accidentally spend funds through the Agent API?', 'No. The Agent API and MCP server register read-only discovery and calculation tools. There is no endpoint that can submit an order or move funds.'],
  ['What happens if an upstream GPU cloud API rate-limits or goes offline?', 'The index preserves the last synchronized snapshot, marks affected rows by source, and falls back to a disclosed baseline. Stale data is never presented as a live feed.'],
];

export default function HomePage() {
  const preview = OFFERS.slice(0, 8);

  return (
    <>
      <section className="hero home-theme-bg" style={{ position: 'relative', overflow: 'hidden' }}>
        <HeroPixelCanvas />
        <div className="container">
          <div className="hero-partner-bar">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="stocks-chip active" style={{ height: 22, padding: '0 9px', fontSize: 10.5 }}>NEW</span>
              Post-Quantum Cryptography · SHA-256 remaining unbreakable forever
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span>Naos</span>
              <span>Raydium</span>
              <span>Uniswap V4</span>
              <span>Jupiter</span>
              <span>Robinhood</span>
              <span>Base</span>
            </span>
          </div>
          <div className="hero-topline">
            <span>PRIVATE COMPUTE INFRASTRUCTURE</span>
            <span>PLATE 01 / SERIES 4663</span>
            <span>#PROVIDERS {STATS.providers}/{STATS.providers}</span>
            <span>
              <LiveClock />
            </span>
            <span className="accent">PRIVATE ACCESS</span>
          </div>

          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow">01 / CONFIDENTIAL GPU ACCESS</span>
              <h1 className="h1 hero-h1">{'POWER WITHOUT\nEXPOSURE.'}</h1>
              <p className="hero-sub">
                Discover GPU resources across {STATS.providers} connected clouds, compare
                compute costs, and request private deals. Built for humans and
                autonomous intelligence.
              </p>

              <div className="hero-ctas">
                <Link href="/gpu-market" className="btn btn-primary btn-lg">
                  Search GPU Market
                </Link>
                <Link href="/swap" className="btn btn-outline btn-lg">
                  Open Naos Swap
                </Link>
                <Link href="/stocks" className="btn btn-ghost btn-lg">
                  Tokenized Stocks →
                </Link>
              </div>

              <div className="ca-row">
                <span className="ca-chip">
                  <span className="ca-label">$LTNS CA</span>
                  {SITE.contract.slice(0, 10)}…{SITE.contract.slice(-6)}
                </span>
                <CopyButton value={SITE.contract} label="Copy CA" />
                <a
                  href={SITE.explorer}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Explorer
                </a>
              </div>
            </div>

            <aside className="hero-side">
              <div className="hero-panel-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <img src="/beam-logo.webp" alt="Beam" width={20} height={16} style={{ borderRadius: 4 }} />
                  Beam Terminal
                </span>
                <span className="pill pill-live">
                  <span className="dot" /> Live
                </span>
              </div>
              <div className="hero-video-wrap">
                <video src="/hero-ascii.mp4" autoPlay loop muted playsInline />
              </div>
              <div className="hero-panel-row">
                <span className="label">Connected Clouds</span>
                <span className="value">
                  {STATS.providers} / {STATS.providers}
                </span>
              </div>
              <div className="hero-panel-row">
                <span className="label">Indexed Offers</span>
                <span className="value">{STATS.offers}</span>
              </div>
              <div className="hero-panel-row">
                <span className="label">GPU Architectures</span>
                <span className="value">{STATS.architectures}</span>
              </div>
              <div className="hero-panel-row">
                <span className="label">Chain</span>
                <span className="value mono">Robinhood · 4663</span>
              </div>
              <div className="hero-panel-row">
                <span className="label">Settlement</span>
                <span className="value mono">$LTNS · USDG</span>
              </div>
              <div style={{ padding: 16 }}>
                <Link href="/gpu-market" className="btn btn-primary btn-block">
                  Open Compute Terminal
                </Link>
              </div>
            </aside>
          </div>
        </div>

        <div className="container">
          <div className="index-strip">
            {INDEX_LINKS.map((item) => (
              <Link href={item.href} key={item.num} className="index-item">
                <span className="index-num">{item.num}</span>
                <span className="index-title">{item.title}</span>
                <span className="index-sub">{item.sub}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-obsidian">
        <div className="container">
          <SectionHeading
            eyebrow="01 / Multi-Provider Infrastructure"
            title="Eight integrated GPU networks. One normalized schema."
            description="Confirmed host offers, catalog pod starting rates, bare metal clusters, decentralized leases, and interruptible spot nodes — separated by precision instead of blurred together."
            meta={
              <>
                <span className="dot" />
                <span>Sync</span>
                <LiveClock />
              </>
            }
          />

          <div className="provider-grid">
            {PROVIDERS.map((p) => (
              <article className="provider-card" key={p.slug}>
                <div className="provider-card-top">
                  <span className="provider-name">{p.name}</span>
                  <span className="pill pill-live">
                    <span className="dot" /> Live feed
                  </span>
                </div>
                <p className="provider-desc">{p.description}</p>
                <div className="provider-foot">
                  <span>{p.count} active offers</span>
                  <Link href="/gpu-market" className="link-arrow">
                    Inspect
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-emerald">
        <div className="container">
          <SectionHeading
            eyebrow="02 / Global Compute · One View"
            title="Live normalized GPU index"
            description="Every row is normalized to USD per GPU-hour with architecture, VRAM, region, stock, and offer precision attached."
            action={
              <Link href="/gpu-market" className="btn btn-outline btn-sm">
                Open full terminal ({STATS.offers})
              </Link>
            }
          />

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>GPU Architecture</th>
                  <th>VRAM</th>
                  <th>Provider</th>
                  <th>Category &amp; Precision</th>
                  <th>Region</th>
                  <th>Rate / GPU / hr</th>
                  <th>Route</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((o) => (
                  <tr key={o.id}>
                    <td className="cell-model">
                      {o.model}
                      <small>
                        {o.gpuCount}x GPU
                      </small>
                    </td>
                    <td>{o.vramTotal} GB</td>
                    <td className="cell-provider">{o.providerName}</td>
                    <td>
                      {o.category} ·{' '}
                      {o.confirmed ? (
                        <span className="accent">Confirmed</span>
                      ) : (
                        <span className="muted">Catalog</span>
                      )}
                    </td>
                    <td>{o.region}</td>
                    <td className="cell-price">
                      ${o.ratePerGpuHourUsd.toFixed(2)}
                      <span className="cell-total">
                        {' '}
                        / ${o.totalPerHourUsd.toFixed(2)} hr
                      </span>
                    </td>
                    <td>
                      <a
                        href={SITE.pons}
                        target="_blank"
                        rel="noreferrer"
                        className="link-arrow"
                      >
                        Provider
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="03 / Two Paths"
            title="Two operational paths to acquire compute"
            description="Baseline discovery stays open and non-custodial. Confidential multi-node procurement is operator-reviewed and encrypted end to end."
          />

          <div className="grid g2">
            <article className="card card-pad">
              <span className="eyebrow">01 / Public Routing</span>
              <h3 className="h3" style={{ marginTop: 14 }}>
                Instant Non-Custodial Deployment
              </h3>
              <p className="body-sm" style={{ marginTop: 12 }}>
                Search the normalized index, compare deterministic costs, then route
                directly to the upstream provider console. Beam Trade never holds funds,
                credentials, or workloads.
              </p>
              <ul className="list-check" style={{ marginTop: 20 }}>
                <li>Live pricing across eight connected clouds</li>
                <li>Deterministic TCO with storage and egress</li>
                <li>Direct deep links into provider consoles</li>
              </ul>
              <div style={{ marginTop: 24 }}>
                <Link href="/market" className="btn btn-primary">
                  Browse live offers
                </Link>
              </div>
            </article>

            <article className="card card-pad panel-emerald">
              <span className="eyebrow">02 / Operator Reviewed</span>
              <h3 className="h3" style={{ marginTop: 14 }}>
                Encrypted Multi-Node Procurement
              </h3>
              <p className="body-sm" style={{ marginTop: 12 }}>
                Submit a sealed budget ceiling and workload profile. Verified desk
                operators source real provider offers without ever reading your
                commercial ceiling.
              </p>
              <ul className="list-check" style={{ marginTop: 20 }}>
                <li>AES-256-GCM budget sealing in-browser</li>
                <li>Priority queue for verified $LTNS holders</li>
                <li>Up to 100% OTC coordination fee rebates</li>
              </ul>
              <div style={{ marginTop: 24 }}>
                <Link href="/desk" className="btn btn-primary">
                  Open private compute desk
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section surface-carbon">
        <div className="container">
          <SectionHeading
            eyebrow="04 / Capabilities"
            title="Engineered for teams, institutions, and autonomous agents"
            description="Privacy is enforced at the field level, not just promised in a policy. Every cost result is deterministic and reproducible."
          />

          <div className="grid g3">
            {FEATURES.map((f, i) => (
              <article className="card card-pad" key={f.title}>
                <span className="index-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3" style={{ marginTop: 12 }}>
                  {f.title}
                </h3>
                <p className="body-sm" style={{ marginTop: 10 }}>
                  {f.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="05 / Architecture Tiers"
            title="Indexed GPU tiers & AI workload alignment"
            description="From prosumer inference to frontier pretraining — each tier is matched to the workload it actually serves."
          />

          <div className="grid g4">
            {TIERS.map((t) => (
              <article className="card card-pad" key={t.name}>
                <h3 className="h3">{t.name}</h3>
                <p className="mono" style={{ marginTop: 12, fontSize: 11, color: 'var(--green-highlight)' }}>
                  {t.range}
                </p>
                <p className="body-sm" style={{ marginTop: 12 }}>
                  {t.models}
                </p>
                <p className="body-sm" style={{ marginTop: 10, color: 'var(--text-muted)' }}>
                  {t.use}
                </p>
                <div style={{ marginTop: 20 }}>
                  <Link href="/market" className="link-arrow">
                    Compare rates
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-emerald-deep">
        <div className="container">
          <SectionHeading
            eyebrow="06 / Privacy & Security"
            title="Cryptographic privacy & security controls"
            description="Sealed procurement, zero-persistence sessions, and record-bound encryption boundaries."
          />

          <div className="grid g3">
            {SECURITY.map((s, i) => (
              <article className="card card-pad" key={s.title}>
                <span className="index-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3" style={{ marginTop: 12 }}>
                  {s.title}
                </h3>
                <p className="body-sm" style={{ marginTop: 10 }}>
                  {s.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-obsidian">
        <div className="container">
          <SectionHeading
            eyebrow="07 / Roadmap"
            title="Four-stage infrastructure roadmap"
            action={
              <Link href="/roadmap" className="link-arrow">
                Detailed roadmap
              </Link>
            }
          />

          <div className="grid g4">
            {PHASES.map(([no, title, status, body]) => (
              <article className="card card-pad" key={no}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span className="index-num">{no}</span>
                  <span className={`pill ${status === 'Operational' ? 'pill-live' : 'pill-warn'}`}>
                    {status}
                  </span>
                </div>
                <h3 className="h3" style={{ marginTop: 14, fontSize: '1rem' }}>
                  {title}
                </h3>
                <p className="body-sm" style={{ marginTop: 10 }}>
                  {body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-last surface-carbon">
        <div className="container container-narrow">
          <SectionHeading
            eyebrow="08 / Technical FAQ"
            title="Frequently asked technical questions"
          />

          <div className="faq-list">
            {FAQS.map(([q, a]) => (
              <details className="faq-item" key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>

          <div className="panel panel-emerald" style={{ marginTop: 48, padding: 32 }}>
            <span className="eyebrow">Private access</span>
            <h2 className="h2" style={{ marginTop: 14 }}>
              Power without exposure.
            </h2>
            <p className="body-sm" style={{ marginTop: 12, maxWidth: 640 }}>
              Start with the live market, seal a procurement request, or size a
              workload against real inventory.
            </p>
            <div className="hero-ctas" style={{ marginTop: 24 }}>
              <Link href="/market" className="btn btn-primary">
                Explore GPU market
              </Link>
              <Link href="/desk" className="btn btn-outline">
                Private compute desk
              </Link>
              <Link href="/broker" className="btn btn-outline">
                AI broker
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
