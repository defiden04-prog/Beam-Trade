import Link from 'next/link';
import DeskClient from '@/components/DeskClient';

export const metadata = {
  title: 'Private Compute Desk | Beam Trade',
  description:
    'Submit non-public GPU procurement requests with client-sealed budget ceilings and workload notes.',
};

export default function DeskPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Beam Trade</Link>
            <span className="sep">/</span>
            <span>Private Compute Desk</span>
          </div>
          <span className="eyebrow" style={{ display: 'block', marginTop: 20 }}>
            Confidential Procurement Module · Beta
          </span>
          <h1 className="h1">Private Compute Desk</h1>
          <p className="lead">
            Submit non-public GPU procurement requests without broadcasting your
            commercial ceiling or workload profile to public order books.
          </p>

          <div className="panel" style={{ marginTop: 28, padding: 20, maxWidth: 980 }}>
            <span className="eyebrow eyebrow-muted">Operator-reviewed desk</span>
            <p className="body-sm" style={{ marginTop: 10 }}>
              Requests are reviewed by authorized Beam Trade desk operators who source
              and attach real, verified provider offers. On-chain $LTNS holdings on
              Robinhood Chain (4663) are verified at submission to unlock priority
              queue placement and up to 100% OTC coordination fee rebates. Never
              upload model weights, datasets, private keys, or identity documents.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-last">
        <div className="container">
          <DeskClient />
        </div>
      </section>
    </>
  );
}
