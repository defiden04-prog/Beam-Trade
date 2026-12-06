import Link from 'next/link';
import { SectionHeading } from '@/components/ui';

export const metadata = {
  title: 'Infrastructure Roadmap | Beam Trade',
  description: 'Engineering delivery and protocol evolution across four disciplined stages.',
};

const PHASES = [
  {
    no: 'PHASE 01',
    status: 'Operational',
    stage: 'Foundation Layer · Live',
    title: 'Multi-Cloud GPU Index & Deterministic Cost Engine',
    active: true,
    body: 'Real-time ingestion, schema normalization, longitudinal price snapshot persistence, and deterministic TCO calculation across global GPU providers.',
    items: [
      'Live adapters for Vast.ai, Runpod, CUDO Compute, Vultr Cloud GPU, Akash Network, Lambda Cloud, Crusoe Cloud, and Scaleway.',
      'Canonical hardware normalization across NVIDIA Blackwell, Hopper, Ada, Ampere, and AMD Instinct architectures.',
      'Strict separation of confirmed host offers, catalog pod starting rates, bare metal clusters, decentralized leases, and interruptible spot nodes.',
      'Longitudinal snapshot storage with stale-data preservation during upstream API rate limits.',
      'Deterministic compute calculator modeling GPU-hours, 730-hour prorated storage, egress, and ancillary fees.',
    ],
  },
  {
    no: 'PHASE 02',
    status: 'Operational',
    stage: 'Confidentiality & Agent Layer · Live',
    title: 'Robinhood Chain SIWE, Encrypted Desk & Read-Only Agent API',
    active: true,
    body: 'Cryptographic wallet authentication, field-encrypted OTC compute procurement, grounded AI hardware sizing, and structured autonomous agent interfaces.',
    items: [
      'Native Robinhood Chain (4663) integration with live on-chain $LTNS balance verification.',
      'Gasless EIP-4361 Sign-In with Ethereum with replay-proof single-use nonces and HMAC-signed sessions.',
      'Private Compute Desk with AES-256-GCM budget encryption, priority holder sourcing queues, and settlement rail discounts.',
      'Isolated user dashboard and server-enforced operator console for verified quote fulfillment.',
      'AI Compute Broker private session mode plus tiered Read-Only Agent API v1 and stdio MCP server.',
    ],
  },
  {
    no: 'PHASE 03',
    status: 'In development',
    stage: 'Execution & Settlement Layer · Next',
    title: 'Direct Sub-Account Provisioning, Supplier Portal & Chain Settlement',
    body: 'Transitioning from non-custodial routing and operator-curated quotes to automated instance provisioning, cryptographic supplier bidding, and programmable stablecoin settlement.',
    items: [
      'Automated SSH key injection and one-click instance orchestration across partner cloud APIs via isolated sub-accounts.',
      'Cryptographic supplier portal allowing verified operators to submit sealed quotes without viewing client ceilings.',
      'Programmable compute settlement contracts supporting $LTNS and USDG milestone-based rental release.',
      'HTTP 402 payment-gated execution endpoints for bounded agent provisioning under wallet spending caps.',
    ],
  },
  {
    no: 'PHASE 04',
    status: 'Research',
    stage: 'Verifiable Confidential Compute · Horizon',
    title: 'Hardware-Attested GPU Enclaves & Cryptographic Compute Receipts',
    body: 'Extending privacy from the procurement and budget layer down to physical GPU memory execution through hardware attestation.',
    items: [
      'Remote attestation verification for confidential GPU enclaves.',
      'Signed compute receipts binding workload hashes to attested execution.',
      'Selective disclosure for auditors without exposing model weights or datasets.',
      'Open specification for verifiable inference and training pipelines.',
    ],
  },
];

const PRINCIPLES = [
  ['Read-only by default', 'Autonomous surfaces can discover and calculate, never spend.'],
  ['Ciphertext at rest', 'Sensitive desk fields are stored only as sealed envelopes.'],
  ['No custody', 'Public routing sends users to upstream provider consoles.'],
  ['Disclosed fallbacks', 'Stale or baseline data is always labeled, never faked as live.'],
];

export default function RoadmapPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Beam Trade</Link>
            <span className="sep">/</span>
            <span>Roadmap</span>
          </div>
          <span className="eyebrow" style={{ display: 'block', marginTop: 20 }}>
            Engineering Delivery &amp; Protocol Evolution
          </span>
          <h1 className="h1">Infrastructure Roadmap</h1>
          <p className="lead">
            Beam Trade is engineered in four disciplined stages: starting with live
            multi-cloud price normalization and encrypted procurement workflows that
            operate today, and advancing toward programmable settlement and
            hardware-attested confidential computing.
          </p>
        </div>
      </section>

      <section className="section section-last">
        <div className="container container-narrow">
          {PHASES.map((phase) => (
            <article className={`phase${phase.active ? ' phase-active' : ''}`} key={phase.no}>
              <div>
                <span className="phase-no">{phase.no}</span>
                <h3>{phase.title}</h3>
                <div className="phase-meta">{phase.stage}</div>
                <div style={{ marginTop: 14 }}>
                  <span className={`pill ${phase.status === 'Operational' ? 'pill-live' : 'pill-warn'}`}>
                    {phase.status}
                  </span>
                </div>
              </div>
              <div>
                <p className="body-sm">{phase.body}</p>
                <span className="eyebrow eyebrow-muted" style={{ display: 'block', marginTop: 18 }}>
                  Engineering deliverables &amp; scope
                </span>
                <ul style={{ marginTop: 12 }}>
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          <div style={{ marginTop: 48 }}>
            <SectionHeading
              eyebrow="Security Principles"
              title="Security across every release"
            />
            <div className="grid g2">
              {PRINCIPLES.map(([title, body]) => (
                <article className="card card-pad" key={title}>
                  <h3 className="h3" style={{ fontSize: '1rem' }}>{title}</h3>
                  <p className="body-sm" style={{ marginTop: 8 }}>{body}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="panel panel-emerald" style={{ marginTop: 32, padding: 28 }}>
            <span className="eyebrow">Next step</span>
            <h2 className="h2" style={{ marginTop: 12 }}>Inspect the live index</h2>
            <p className="body-sm" style={{ marginTop: 10 }}>
              Phases 01 and 02 are operational today. Compare real offers or read
              the agent contract.
            </p>
            <div className="hero-ctas" style={{ marginTop: 20 }}>
              <Link href="/market" className="btn btn-primary">Open GPU market</Link>
              <Link href="/docs" className="btn btn-outline">Read documentation</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
