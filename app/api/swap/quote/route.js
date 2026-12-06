import { NextResponse } from 'next/server';
import { getNaosQuote } from '@/lib/naos';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from') || 'USDC';
  const to = searchParams.get('to') || 'NVDAx';
  const amount = searchParams.get('amount') || '0';
  const slippage = Number(searchParams.get('slippage') || 50);
  const trader = searchParams.get('trader') || undefined;
  const fast = searchParams.get('fast') !== 'false';
  const chain = searchParams.get('chain') || undefined;
  const tokenIn = searchParams.get('tokenIn') || undefined;
  const tokenOut = searchParams.get('tokenOut') || undefined;
  const decimalsIn = searchParams.get('decimalsIn') || undefined;
  const decimalsOut = searchParams.get('decimalsOut') || undefined;

  const result = await getNaosQuote({
    from,
    to,
    amount,
    slippageBps: slippage,
    trader,
    fast,
    chain,
    tokenIn,
    tokenOut,
    decimalsIn,
    decimalsOut,
  });

  return NextResponse.json(result, {
    status: result.success ? 200 : 400,
    headers: { 'Cache-Control': 'no-store' },
  });
}
