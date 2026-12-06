import { NextResponse } from 'next/server';
import { getNaosCandles } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const chain = searchParams.get('chain') || undefined;
  const interval = searchParams.get('interval') || '15m';

  const result = await getNaosCandles({ token, chain, interval });
  return NextResponse.json(result, {
    status: 200,
    headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30' },
  });
}
