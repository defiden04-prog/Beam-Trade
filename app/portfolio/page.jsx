import PortfolioClient from '@/components/PortfolioClient';
import { LightTheme } from '@/components/AppLight';

export const metadata = {
  title: 'Portfolio | Beam Trade',
  description:
    'Tokenized equities and stablecoins in one book, marked to live catalog prices with deterministic cost basis and P/L.',
};

export default function PortfolioPage() {
  return (
    <>
      <LightTheme />
      <PortfolioClient />
    </>
  );
}
