import { NextResponse } from 'next/server';
import {
  COINGECKO_CATEGORY_MAP,
  getCoinGeckoCategories,
  getCoinGeckoGlobal,
  getCoinGeckoMarkets,
  getCoinGeckoTrending,
} from '@/lib/coingecko';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const tab = searchParams.get('tab') || 'All';
  const categoryId = searchParams.get('categoryId') || '';
  const categoryName = searchParams.get('categoryName') || categoryId;
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const perPage = Math.min(250, Math.max(10, Number(searchParams.get('perPage') || 250)));

  if (tab === 'global') {
    const [global, trending] = await Promise.all([
      getCoinGeckoGlobal(),
      getCoinGeckoTrending(),
    ]);
    return NextResponse.json({ success: true, global, trending });
  }

  if (searchParams.get('categories') === '1') {
    const categories = await getCoinGeckoCategories();
    return NextResponse.json({ success: true, count: categories.length, categories });
  }

  if (categoryId) {
    const coins = await getCoinGeckoMarkets({
      category: categoryId,
      perPage,
      page,
      label: categoryName,
    });
    return NextResponse.json(
      { success: true, categoryId, page, count: coins.length, coins },
      { headers: { 'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=60' } }
    );
  }

  const mapped = COINGECKO_CATEGORY_MAP[tab];
  const coins = mapped
    ? await getCoinGeckoMarkets({
        category: mapped.category || '',
        ids: mapped.ids || '',
        perPage,
        page,
        label: mapped.label,
      })
    : await getCoinGeckoMarkets({ perPage, page, label: 'Crypto' });

  return NextResponse.json(
    { success: true, tab, page, count: coins.length, coins },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=60',
      },
    }
  );
}
