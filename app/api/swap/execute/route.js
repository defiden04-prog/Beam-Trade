import { NextResponse } from 'next/server';
import { executeNaosSwap } from '@/lib/naos';

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.trade || !body?.chain || !body?.quoteId) {
      return NextResponse.json(
        { success: false, error: 'trade, chain, and quoteId are required' },
        { status: 400 }
      );
    }
    const { ok, status, data } = await executeNaosSwap(body);
    return NextResponse.json(data, { status: ok ? 200 : status });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || 'Execute failed' },
      { status: 500 }
    );
  }
}
