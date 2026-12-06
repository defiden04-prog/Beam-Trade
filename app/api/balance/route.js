import { NextResponse } from 'next/server';
import { getNaosBalance } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const wallet = searchParams.get('wallet');
  const token = searchParams.get('token');
  const chain = searchParams.get('chain');
  const result = await getNaosBalance({ wallet, token, chain });
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
