import { NextResponse } from 'next/server';
import { getNaosTokenInfo } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const chain = searchParams.get('chain') || undefined;
  const result = await getNaosTokenInfo({ token, chain });
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
