import { Suspense } from 'react';
import SwapClient from '@/components/SwapClient';
import { LightTheme } from '@/components/AppLight';
import { getNaosStocks, getNaosVolumeStats } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Swap | Beam',
  description:
    'Trade tokenized stocks and stablecoins via Naos universal routing with super-fast execution and a 1% fee.',
};

export default async function SwapPage() {
  const [stocksData, volumeStats] = await Promise.all([
    getNaosStocks(),
    getNaosVolumeStats(),
  ]);
  return (
    <>
      <LightTheme />
      <Suspense fallback={null}>
        <SwapClient
          initialStocks={stocksData?.stocks || []}
          initialVolumeStats={volumeStats}
        />
      </Suspense>
    </>
  );
}
