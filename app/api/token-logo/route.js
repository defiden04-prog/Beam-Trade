import { NextResponse } from 'next/server';
import { searchCoinGeckoLogo } from '@/lib/coingecko';
import { getNaosTokenInfo } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || '';
  const address = searchParams.get('address') || '';
  const chain = searchParams.get('chain') || '';

  let logo = null;

  if (address && address !== '0x0000000000000000000000000000000000000000') {
    const info = await getNaosTokenInfo({ token: address, chain: chain || undefined });
    if (info?.success && info.token?.logo) {
      logo = info.token.logo;
    }
  }

  if (!logo && symbol) {
    logo = await searchCoinGeckoLogo(symbol);
  }

  return NextResponse.json(
    { success: Boolean(logo), symbol, logo },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}
