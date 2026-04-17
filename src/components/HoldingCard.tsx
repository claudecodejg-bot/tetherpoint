import { Link } from 'react-router-dom';
import type { Holding } from '../types';
import { formatCurrency, formatPct, holdingGain, latestValuation } from '../lib/portfolio';
import CompanyLogo from './CompanyLogo';
import Sparkline from './Sparkline';
import ProxyQuote from './ProxyQuote';

export default function HoldingCard({ h }: { h: Holding }) {
  const { abs, pct } = holdingGain(h);
  const up = abs >= 0;
  const proxy = h.proxyTickers[0];

  return (
    <Link
      to={`/investments/${h.slug}`}
      className="card group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-pop"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo domain={h.domain} name={h.name} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-semibold leading-tight text-ink">
              {h.name}
            </h3>
            <span className="chip">{h.sector}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted">{h.stage} · since {h.entryDate.slice(0, 7)}</p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-snug text-muted">{h.thesis}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Invested
          </div>
          <div className="font-display text-lg font-semibold text-ink">
            {formatCurrency(h.invested, { compact: true })}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Mark
          </div>
          <div className="font-display text-lg font-semibold text-ink">
            {formatCurrency(latestValuation(h), { compact: true })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
            up ? 'bg-camel-50 text-camel-700' : 'bg-coral/10 text-coral'
          }`}
        >
          {up ? '▲' : '▼'} {formatPct(pct)}
        </span>
        <span className="text-muted">{formatCurrency(abs, { compact: true })} gain</span>
      </div>

      {proxy && (
        <div className="mt-4 rounded-xl border border-line bg-white/60 p-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-muted">
            <span>Proxy · {proxy}</span>
            <ProxyQuote ticker={proxy} />
          </div>
          <Sparkline ticker={proxy} height={36} color={up ? '#C69645' : '#2E6547'} />
        </div>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-forest-500/5 opacity-0 transition group-hover:opacity-100"
      />
    </Link>
  );
}
