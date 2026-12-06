'use client';

import Link from 'next/link';
import TokenLogo from '@/components/TokenLogo';

export function LivePriceCell({ value, formatted, flashDir }) {
  const cls =
    flashDir === 'up'
      ? 'price-cell-live price-pop-up'
      : flashDir === 'down'
        ? 'price-cell-live price-pop-down'
        : 'price-cell-live';
  return (
    <span key={`${value}-${flashDir || 'idle'}`} className={cls} style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>
      {formatted}
    </span>
  );
}

export function LivePriceTape({ items = [], flashes = {}, formatPrice }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const topItems = items.slice(0, 16);
  const doubled = [...topItems, ...topItems];

  return (
    <div className="live-tape-wrap glass" aria-label="Live moving price tape">
      <div className="live-tape-track">
        {doubled.map((item, idx) => {
          const pos = Number(item.changePct || 0) >= 0;
          const flash = flashes[item.symbol];
          return (
            <Link
              key={`${item.symbol}-${idx}`}
              href={item.href || `/swap?from=USDC&to=${encodeURIComponent(item.symbol)}`}
              className="live-tape-item"
            >
              <TokenLogo src={item.logo} symbol={item.symbol} size={18} radius={99} />
              <span style={{ fontWeight: 700 }}>{item.symbol}</span>
              {item.chain && (
                <span className="stock-chain-pill" style={{ fontSize: 10, padding: '1px 5px' }}>
                  {item.chain}
                </span>
              )}
              <LivePriceCell
                value={item.priceUsd}
                formatted={formatPrice(item.priceUsd)}
                flashDir={flash}
              />
              <span className={pos ? 'chg-pos' : 'chg-neg'} style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>
                {pos ? '+' : ''}{Number(item.changePct || 0).toFixed(2)}%
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
