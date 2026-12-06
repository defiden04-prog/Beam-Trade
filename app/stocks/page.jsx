import StocksClient from '@/components/StocksClient';
import { LightTheme } from '@/components/AppLight';
import { enrichCatalogWithNaos, getNaosStocks } from '@/lib/naos';
import { EXTRA_RWA_ASSETS } from '@/lib/rwaCatalog';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Stocks | Beam',
  description:
    'Browse live tokenized stocks and ETFs powered by Naos Trade. Trade equities on-chain with super-fast routing and a 1% fee.',
};

export default async function StocksPage() {
  const [initialData, extraAssets] = await Promise.all([
    getNaosStocks(),
    enrichCatalogWithNaos(EXTRA_RWA_ASSETS, 'rwa-extra'),
  ]);
  return (
    <>
      <LightTheme />
      <StocksClient initialData={{ ...initialData, extraAssets }} />
    </>
  );
}
