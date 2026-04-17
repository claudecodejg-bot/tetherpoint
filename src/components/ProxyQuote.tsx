import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { getQuote } from '../lib/finnhub';
import type { Quote } from '../types';
import { formatPct } from '../lib/portfolio';

interface Props {
  ticker: string;
  size?: 'sm' | 'md';
}

export default function ProxyQuote({ ticker, size = 'sm' }: Props) {
  const [q, setQ] = useState<Quote | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancel = false;
    getQuote(ticker).then((r) => {
      if (cancel) return;
      setQ(r);
      setLoaded(true);
    });
    return () => {
      cancel = true;
    };
  }, [ticker]);

  if (!loaded) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-line/70 px-2.5 py-0.5 text-xs text-muted">
        {ticker}
        <span className="inline-block h-2 w-6 animate-pulse rounded bg-muted/30" />
      </span>
    );
  }

  if (!q) {
    return (
      <span className="chip-neutral text-xs" title="Proxy ticker — live quote unavailable">
        {ticker}
      </span>
    );
  }

  const up = q.percentChange >= 0;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 font-medium',
        size === 'md' ? 'py-1 text-sm' : 'py-0.5 text-xs',
        up
          ? 'border-camel-100 bg-camel-50 text-camel-700'
          : 'border-coral/20 bg-coral/5 text-coral',
      )}
      title={`${ticker} · $${q.current.toFixed(2)} (${formatPct(q.percentChange)})`}
    >
      <span className="font-semibold">{ticker}</span>
      <span className="opacity-70">${q.current.toFixed(2)}</span>
      <span className="font-semibold">{formatPct(q.percentChange)}</span>
    </span>
  );
}
