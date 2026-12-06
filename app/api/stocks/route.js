import { NextResponse } from 'next/server';
import { enrichCatalogWithNaos, getNaosStocks } from '@/lib/naos';
import { EXTRA_RWA_ASSETS } from '@/lib/rwaCatalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [data, extraAssets] = await Promise.all([
    getNaosStocks(),
    enrichCatalogWithNaos(EXTRA_RWA_ASSETS, 'rwa-extra'),
  ]);
  return NextResponse.json(
    { ...data, extraAssets },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60',
      },
    }
  );
}
