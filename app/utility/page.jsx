import Link from 'next/link';
import { SITE, STATS } from '@/lib/site';
import { SectionHeading } from '@/components/ui';
import CopyButton from '@/components/CopyButton';
import UtilitySimulator from '@/components/UtilitySimulator';

export const metadata = {
  title: 'Platform & $LTNS Utility | Beam Trade',
  description:
    'Infrastructure capabilities and $LTNS token mechanics on Robinhood Chain (4663).',
};

const TIER_CARDS = [
  {
    no: 'TIER 00',
    name: 'Open Access',
    hold: '0 $LTNS (baseline)',
    fee: '1.00%',
    broker: '30 / 15m',
    rpm: '60 RPM',
    points: [
      'Full 8-cloud GPU market terminal and deterministic TCO calculator',
      'Standard Private Compute Desk submission (1.00% OTC coordination fee)',
      '30 AI Broker sizing queries per 15 minutes when signed in',
      '60 req/min Agent API and stdio MCP discovery',
    ],
  },
  {
    no: 'TIER 01',
    name: 'Verified Holder',
    hold: '100,000+ $LTNS',
    fee: '0.75%',
    broker: '75 / 15m',
    rpm: '150 RPM',
    highlight: true,
    points: [
      'On-chain Verified Holder badge attached to SIWE session and desk orders',
      'Priority batch operator routing on Private Compute Desk',
      '25% OTC Desk fee rebate (0.60% when settling in $LTNS)',
      '75 AI Broker queries / 15m and 150 req/min Agent API',
    ],
  },
  {
    no: 'TIER 02',
    name: 'Priority Desk',
    hold: '1,000,000+ $LTNS',
    fee: '0.50%',
    broker: '150 / 15m',
    rpm: '300 RPM',
    points: [
      'Dedicated multi-node cluster sourcing across eight connected clouds',
      '50% OTC Desk fee rebate (0.35% when settling in $LTNS)',
      '150 AI Broker queries / 15m for architecture benchmarking',
      '300 req/min Agent API throughput',
    ],
  },
  {
    no: 'TIER 03',
    name: 'Institutional Clearing',
    hold: '5,000,000+ $LTNS',
    fee: '0.00%',
    broker: '300 / 15m',
    rpm: '600 RPM',
    points: [
      '100% OTC Desk coordination fee waiver on cluster quotes',
      'Top-of-queue direct allocation for H100, H200, B200, and MI300X',
      '300 AI Broker queries / 15m and 900 req/min on /calculate',
      'Institutional settlement and dedicated operator liaison',
    ],
  },
];

const ROLES = [
  ['Compute Buyers', 'Compare normalized rates, seal budgets, and route to upstream consoles without custody.'],
  ['Suppliers & Operators', 'Attach verified offers to sealed demand without exposing client ceilings to public order books.'],
  ['Autonomous Agents', 'Discover capacity and run deterministic calculations through read-only REST and MCP tools.'],
];

const ACQUIRE = [
  ['Search', 'Filter the normalized index by model, VRAM, region, provider, and precision.'],
  ['Calculate', 'Run the deterministic TCO engine across GPU-hours, storage, egress, and surcharges.'],
  ['Route', 'Open the upstream provider console directly. No platform custody, no credential storage.'],
  ['Coordinate', 'For multi-node clusters, submit a sealed desk request for operator sourcing.'],
];

export default function UtilityPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Beam Trade</Link>
            <span className="sep">/</span>
            <span>Utility</span>
          </div>
          <span className="eyebrow" style={{ display: 'block', marginTop: 20 }}>
            Infrastructure Capabilities &amp; $LTNS Token Mechanics
          </span>
          <h1 className="h1">Platform &amp; $LTNS Utility</h1>
          <p className="lead">
            Beam Trade operates as a privacy-first intelligence, normalization, and
            confidential procurement layer above fragmented GPU clouds. Baseline
            market discovery remains open and non-custodial, while $LTNS on
            Robinhood Chain (4663) powers verified OTC queue priority, fee rebates,
            and autonomous agent throughput scaling.
          </p>

          <div className="grid g4" style={{ marginTop: 32 }}>
            <div className="stat">
              <div className="stat-num">{STATS.providers}</div>
              <div className="stat-label">Integrated providers</div>
            </div>
            <div className="stat">
              <div className="stat-num">{STATS.offers}</div>
              <div className="stat-label">Indexed offers</div>
            </div>
            <div className="stat">
              <div className="stat-num">{STATS.architectures}</div>
              <div className="stat-label">GPU architectures</div>
            </div>
            <div className="stat">
              <div className="stat-num" style={{ fontSize: '1.15rem', paddingTop: 4 }}>
                $LTNS · 4663
              </div>
              <div className="stat-label">Ecosystem token &amp; chain</div>
            </div>
          </div>

          <div className="ca-row">
            <span className="ca-chip">
              <span className="ca-label">Contract</span>
              {SITE.contract}
            </span>
            <CopyButton value={SITE.contract} label="Copy CA" />
            <a href={SITE.pons} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
              Buy on Pons
            </a>
            <a href={SITE.explorer} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
              Explorer
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="ltns-standing">
        <div className="container">
          <SectionHeading
            eyebrow="01 / Tokenomics & On-Chain Standing"
            title="Verified compute standing on Robinhood Chain"
            description="Every authenticated session, desk order, broker query, and Agent API call resolves live balanceOf state directly against the Robinhood Chain RPC (1,000,000,000 $LTNS fixed supply, 18 decimals)."
          />

          <div className="split">
            <div className="panel panel-emerald panel-pad">
              <span className="eyebrow">Live Balance Inspector</span>
              <div className="result-box" style={{ marginTop: 14 }}>
                <div className="result-total">
                  <div>
                    <span className="label">On-chain standing</span>
                    <div className="amount">0 $LTNS</div>
                  </div>
                  <span className="pill">Unlocked · Tier 00</span>
                </div>
                <div className="result-line">
                  <span className="k">Wallet</span>
                  <span className="v">Not connected</span>
                </div>
                <div className="result-line">
                  <span className="k">Progress to next tier</span>
                  <span className="v">100,000 $LTNS</span>
                </div>
                <div className="result-line">
                  <span className="k">Chain</span>
                  <span className="v">Robinhood Chain · 4663</span>
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <button type="button" className="btn btn-primary">
                  Connect wallet
                </button>
              </div>
            </div>

            <div>
              <div className="steps">
                <div className="step">
                  <h3>Fixed supply</h3>
                  <p>1,000,000,000 $LTNS with 18 decimals. Standing is read live, never cached as a claim.</p>
                </div>
                <div className="step">
                  <h3>Tier thresholds</h3>
                  <p>100K · 1M · 5M $LTNS unlock progressively stronger desk routing and API throughput.</p>
                </div>
                <div className="step">
                  <h3>Settlement rebate</h3>
                  <p>Paying desk orders in $LTNS grants an additional 0.15% rebate on top of holder tier standing.</p>
                </div>
                <div className="step">
                  <h3>No custody</h3>
                  <p>Balances are verified for entitlement only. The platform never takes custody of user funds.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section surface-emerald">
        <div className="container">
          <SectionHeading
            eyebrow="02 / Fee & Quota Simulator"
            title="Deterministic OTC fee & quota simulator"
            description="Preview the effective OTC coordination fee and throughput ceilings for each holder tier and settlement rail."
          />
          <UtilitySimulator />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="03 / Holder Tiers"
            title="Concrete value across four standing tiers"
            description="Tiers are read from live on-chain balances and apply uniformly across the desk, broker, and Agent API."
          />

          <div className="grid g4">
            {TIER_CARDS.map((t) => (
              <article className={`tier${t.highlight ? ' tier-highlight' : ''}`} key={t.no}>
                <span className="tier-no">{t.no}</span>
                <h3>{t.name}</h3>
                <span className="tier-hold">{t.hold}</span>
                <dl>
                  <div>
                    <dt>OTC fee</dt>
                    <dd>{t.fee}</dd>
                  </div>
                  <div>
                    <dt>AI broker</dt>
                    <dd>{t.broker}</dd>
                  </div>
                  <div>
                    <dt>Agent API</dt>
                    <dd>{t.rpm}</dd>
                  </div>
                </dl>
                <ul>
                  {t.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-carbon">
        <div className="container">
          <div className="split">
            <div>
              <SectionHeading eyebrow="04 / Roles" title="Value across three operational roles" />
              <div className="steps">
                {ROLES.map(([title, body]) => (
                  <div className="step" key={title}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <SectionHeading eyebrow="05 / Acquisition" title="How users acquire compute" />
              <div className="steps">
                {ACQUIRE.map(([title, body]) => (
                  <div className="step" key={title}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-last">
        <div className="container">
          <SectionHeading
            eyebrow="06 / Identity & Settlement"
            title="Cryptographic identity & programmable settlement"
            description="Wallet sessions are gasless, replay-proof, and scoped to entitlement. Settlement rails are explicit per order."
          />
          <div className="grid g3">
            <article className="card card-pad">
              <span className="index-num">01</span>
              <h3 className="h3" style={{ marginTop: 12 }}>Gasless SIWE sessions</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                EIP-4361 sign-in with single-use nonces and HMAC-signed HTTP-only
                session cookies. Connecting a wallet alone grants nothing.
              </p>
            </article>
            <article className="card card-pad">
              <span className="index-num">02</span>
              <h3 className="h3" style={{ marginTop: 12 }}>Explicit settlement rails</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                USDG, $LTNS, ETH on Robinhood Chain, or upstream USD. Discounts are
                applied only where the rail is eligible.
              </p>
            </article>
            <article className="card card-pad">
              <span className="index-num">03</span>
              <h3 className="h3" style={{ marginTop: 12 }}>Record-bound encryption</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                Desk ciphertext is bound to its record ID, preventing
                transplantation between orders or wallets.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
