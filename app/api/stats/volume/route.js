import { NextResponse } from 'next/server';
import { getNaosVolumeStats } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getNaosVolumeStats();
  return NextResponse.json(data, {
    headers: { 'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=15' },
  });
}
