'use client';

import { useEffect, useState } from 'react';

export default function LiveClock({ prefix = '' }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setValue(`${d.toISOString().slice(0, 19).replace('T', ' ')} UTC`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="mono" suppressHydrationWarning>
      {prefix}
      {value || '—'}
    </span>
  );
}
