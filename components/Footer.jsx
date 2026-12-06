'use client';

import { usePathname } from 'next/navigation';
import AsciiFooter from '@/components/AsciiFooter';
import { SITE } from '@/lib/site';

const BEAM_COLUMNS = [
  {
    title: 'Markets',
    links: [
      { label: 'Stocks', href: '/stocks' },
      { label: 'Swap', href: '/swap' },
      { label: 'Markets', href: '/market' },
      { label: 'GPU Market', href: '/gpu-market' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Early Access', href: '/early' },
      { label: 'Portfolio', href: '/portfolio' },
      { label: 'Private Desk', href: '/desk' },
      { label: 'AI Broker', href: '/broker' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Agent API', href: '/docs#agent-api' },
      { label: 'Utility', href: '/utility' },
      { label: 'Roadmap', href: '/roadmap' },
    ],
  },
  {
    title: 'Security',
    links: [
      { label: 'Post-Quantum', href: '/docs#privacy-model' },
      { label: 'SHA-256 Proof', href: '/docs#privacy-model' },
      { label: 'Privacy Policy', href: '/docs#privacy-model' },
      { label: 'Terms of Use', href: '/docs#privacy-model' },
    ],
  },
];

const BEAM_SOCIALS = [
  { label: 'X', href: SITE.x, external: true },
  { label: 'GitHub', href: SITE.github, external: true },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname === '/early') return null;

  return (
    <AsciiFooter
      brand={SITE.shortName}
      tagline="Tokenized stocks, private compute, and post-quantum cryptography — SHA-256 remaining unbreakable forever."
      columns={BEAM_COLUMNS}
      socials={BEAM_SOCIALS}
      copyright="© 2026 Beam · Naos Universal Routing · 1.00% Fee"
      backdrop={false}
      autoplay={false}
    />
  );
}
