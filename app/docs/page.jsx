import Link from 'next/link';
import { SITE } from '@/lib/site';
import { SectionHeading } from '@/components/ui';

export const metadata = {
  title: 'Documentation | Beam Trade',
  description:
    'Reference for the read-only Agent API, multi-cloud provider normalization, Robinhood Chain authentication, and privacy boundaries.',
};

const ANCHORS = [
  ['#providers', 'Provider Adapters (8)'],
  ['#agent-api', 'Agent API Endpoints'],
  ['#robinhood-chain', 'Robinhood Chain & SIWE'],
  ['#privacy-model', 'Security Boundaries'],
];

const ADAPTERS = [
  {
    name: 'Vast.ai Adapter',
    body: 'Queries verified, rentable on-demand machine bundles via POST /api/v0/bundles/. Carries confirmed_offer precision and dedicated_instance classification, including host reliability, storage, and egress metrics.',
  },
  {
    name: 'Runpod Adapter',
    body: 'Uses the GPU catalog API with an optional key or public GraphQL gpuTypes. Pod catalog starting rates are labeled catalog_starting across secure_pod and community_pod.',
  },
  {
    name: 'CUDO Compute Adapter',
    body: 'Queries machine types and GPU models. Computes runnable 1-GPU VM hourly rates (GPU + minimum vCPU + RAM + public IPv4) and free datacenter GPU stock across EU and North America.',
  },
  {
    name: 'Vultr Cloud GPU Adapter',
    body: 'Ingests plans and bare-metal plans, filtering full-GPU cloud_vm plans and multi-GPU clusters while mapping global IATA datacenter codes.',
  },
  {
    name: 'Akash Network Adapter',
    body: 'Queries live decentralized lease USD/hr market medians and real-time free vs total cluster unit counts.',
  },
  {
    name: 'Lambda Cloud Adapter',
    body: 'Queries instance types when an API key is configured, with automatic public regional availability indexing when omitted.',
  },
  {
    name: 'Crusoe Cloud Adapter',
    body: 'Indexes live clean-energy AI cluster capacity and on-demand regional rates across North American facilities.',
  },
  {
    name: 'Scaleway Sovereign Adapter',
    body: 'Indexes live European sovereign AI GPU instances (H100, L40S, L4) across Paris and Warsaw zones.',
  },
];

const ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/v1/agent/models',
    limit: '60 req / min',
    body: 'Lists distinct normalized GPU models currently observed across connected providers with minimum and median hourly USD rates per GPU and active provider lists.',
    code: 'curl -s "https://latens.trade/api/v1/agent/models"',
  },
  {
    method: 'GET',
    path: '/api/v1/agent/models/history',
    limit: '60 to 600 req / min · 60s cache',
    body: 'Returns recorded min, median, and max hourly USD/GPU prices from live non-stale offers with zero backfill or interpolation. Query: model, window (24h|7d|30d), interval (15m|1h|1d), optional category.',
    code: 'curl -s "https://latens.trade/api/v1/agent/models/history?model=H100&window=7d&interval=1h"',
  },
  {
    method: 'GET',
    path: '/api/v1/agent/offers',
    limit: '60 to 600 req / min',
    body: 'Filters live normalized offers across all connected clouds. Supply X-Latens-Wallet with verified on-chain $LTNS holdings to scale limits.',
    code: 'curl -s -H "X-Latens-Wallet: 0x…" \\\n  "https://latens.trade/api/v1/agent/offers?maxPrice=2.50&minVram=80"',
  },
  {
    method: 'POST',
    path: '/api/v1/agent/calculate',
    limit: '60 to 900 req / min',
    body: 'Runs deterministic rental calculation for a normalized offer and workload. Returns integer-cents breakdown across GPU-hours, storage, egress, and surcharges.',
    code: 'curl -s -X POST "https://latens.trade/api/v1/agent/calculate" \\\n  -H "content-type: application/json" \\\n  -d \'{"offerId":"seed-010","gpuCount":8,"durationHours":72,"storageGb":500}\'',
  },
];

export default function DocsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Beam Trade</Link>
            <span className="sep">/</span>
            <span>Documentation</span>
          </div>
          <span className="eyebrow" style={{ display: 'block', marginTop: 20 }}>
            Technical Specification &amp; Developer Reference
          </span>
          <h1 className="h1">Documentation</h1>
          <p className="lead">
            Reference guide for the Beam Trade read-only Agent API, multi-cloud provider
            normalization, Robinhood Chain authentication, and cryptographic privacy
            boundaries.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
            {ANCHORS.map(([href, label]) => (
              <a key={href} href={href} className="btn btn-outline btn-sm">
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="providers" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <SectionHeading
            eyebrow="01 / Multi-Cloud Adapters & Data Normalization"
            title="Comparable market data without mixed categories"
            description="Beam Trade ingests GPU inventory from documented external provider APIs, normalizes hardware specifications into a unified schema, and records genuine longitudinal price observations over time."
          />
          <div className="grid g2">
            {ADAPTERS.map((a) => (
              <article className="card card-pad" key={a.name}>
                <h3 className="h3" style={{ fontSize: '1rem' }}>{a.name}</h3>
                <p className="body-sm" style={{ marginTop: 10 }}>{a.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-emerald" id="agent-api" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <SectionHeading
            eyebrow="02 / Read-Only Autonomous Agent API (v1)"
            title="Structured endpoints for AI agents"
            description="Agents can discover GPU models, filter live normalized offers, verify synchronization freshness, and run deterministic rental calculations without authentication. External agents operate strictly in read-only mode and cannot spend user funds."
            action={
              <a href={SITE.github} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                GitHub
              </a>
            }
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {ENDPOINTS.map((ep) => (
              <article className="panel panel-pad" key={ep.path}>
                <div className="endpoint">
                  <span className="method">{ep.method}</span>
                  <code>{ep.path}</code>
                  <span className="pill">{ep.limit}</span>
                </div>
                <p className="body-sm">{ep.body}</p>
                <pre className="code-block" style={{ marginTop: 14 }}>{ep.code}</pre>
              </article>
            ))}
          </div>

          <div className="panel panel-emerald" style={{ marginTop: 20, padding: 24 }}>
            <span className="eyebrow">MCP Agent Server</span>
            <p className="body-sm" style={{ marginTop: 10 }}>
              A JSON-RPC 2.0 MCP server over stdio exposes{' '}
              <span className="mono accent">list_offers</span> ·{' '}
              <span className="mono accent">compute_tco</span> ·{' '}
              <span className="mono accent">size_workload</span> ·{' '}
              <span className="mono accent">match_offers</span>. No write tools are
              registered.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="robinhood-chain" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <SectionHeading
            eyebrow="03 / Authentication"
            title="Gasless cryptographic session verification"
            description="Sessions use EIP-4361 Sign-In with Ethereum on Robinhood Chain (Chain ID 4663). Connecting a wallet alone grants nothing; a signed off-chain message establishes a verified session."
          />
          <div className="grid g3">
            <article className="card card-pad">
              <span className="index-num">01</span>
              <h3 className="h3" style={{ marginTop: 12 }}>Single-use nonce</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                Each sign-in challenge is consumed once, preventing replay across
                sessions.
              </p>
            </article>
            <article className="card card-pad">
              <span className="index-num">02</span>
              <h3 className="h3" style={{ marginTop: 12 }}>Live balance check</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                Entitlement resolves balanceOf directly against the chain RPC, not a
                cached claim.
              </p>
            </article>
            <article className="card card-pad">
              <span className="index-num">03</span>
              <h3 className="h3" style={{ marginTop: 12 }}>HTTP-only session</h3>
              <p className="body-sm" style={{ marginTop: 10 }}>
                HMAC-signed cookies keep session material out of client-readable
                storage.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-last" id="privacy-model" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <SectionHeading
            eyebrow="04 / Security Boundaries"
            title="Operational honesty"
            description="Privacy claims are only useful when they are enforced in code and stated precisely."
          />
          <div className="grid g2">
            <article className="card card-pad">
              <h3 className="h3" style={{ fontSize: '1rem' }}>What is protected</h3>
              <ul className="list-check" style={{ marginTop: 12 }}>
                <li>Desk budget ceilings and workload notes sealed in-browser</li>
                <li>Record-bound AAD preventing ciphertext transplantation</li>
                <li>Ciphertext-only persistence for sensitive desk fields</li>
              </ul>
            </article>
            <article className="card card-pad">
              <h3 className="h3" style={{ fontSize: '1rem' }}>What is disclosed</h3>
              <ul className="list-check" style={{ marginTop: 12 }}>
                <li>Public offer normalization and upstream provider routing</li>
                <li>Stale or baseline data is explicitly labeled</li>
                <li>No custody of funds, credentials, or workloads</li>
              </ul>
            </article>
          </div>
          <p className="body-sm" style={{ marginTop: 20, color: 'var(--text-muted)' }}>
            Beam Trade is an independent infrastructure project and is not affiliated
            with, endorsed by, or operated by Robinhood Markets, Inc., Vast.ai,
            Runpod, CUDO Compute, Vultr, Akash Network, Lambda, Crusoe, or Scaleway.
          </p>
        </div>
      </section>
    </>
  );
}
