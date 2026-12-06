import Link from 'next/link';
import BrokerClient from '@/components/BrokerClient';
import { OFFERS } from '@/lib/offers';

export const metadata = {
  title: 'AI Compute Broker | Beam Trade',
  description:
    'Determine minimum VRAM requirements, compare architectures, and match AI workloads against live normalized GPU inventory.',
};

export default function BrokerPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Beam Trade</Link>
            <span className="sep">/</span>
            <span>AI Broker</span>
          </div>
          <span className="eyebrow" style={{ display: 'block', marginTop: 20 }}>
            Grounded Hardware Sizing &amp; Market Advisor
          </span>
          <h1 className="h1">AI Compute Broker</h1>
          <p className="lead">
            Determine minimum VRAM requirements, compare architectures, and match
            AI workloads against live normalized GPU inventory. All cost arithmetic
            is executed deterministically in application code.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              marginTop: 24,
            }}
          >
            <span className="pill pill-live">
              <span className="dot" /> Private session mode
            </span>
            <span className="pill">Zero prompt logging</span>
            <span className="pill">No wallet address sent to model</span>
          </div>
        </div>
      </section>

      <section className="section section-last">
        <div className="container">
          <BrokerClient offers={OFFERS} />
        </div>
      </section>
    </>
  );
}
