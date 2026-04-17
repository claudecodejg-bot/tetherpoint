import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Hero from '../components/Hero';
import CompanyLogo from '../components/CompanyLogo';
import ProxyQuote from '../components/ProxyQuote';
import Sparkline from '../components/Sparkline';
import ValueArea from '../components/ValueArea';
import NewsItem from '../components/NewsItem';
import { useData } from '../state/DataContext';
import {
  formatCurrency,
  formatPct,
  holdingGain,
  latestValuation,
} from '../lib/portfolio';
import type { NewsArticle } from '../types';
import { getCompanyNews } from '../lib/finnhub';
import { searchNews, dedupeByUrl } from '../lib/googleNews';
import { BACKGROUNDS } from '../data/backgrounds';

export default function InvestmentDetail() {
  const { slug } = useParams();
  const { portfolio } = useData();
  const h = portfolio.holdings.find((x) => x.slug === slug);
  const [news, setNews] = useState<NewsArticle[] | null>(null);

  useEffect(() => {
    if (!h) return;
    let cancel = false;
    (async () => {
      const proxyNews = await Promise.all(h.proxyTickers.map((t) => getCompanyNews(t)));
      const companyNews = await searchNews(h.name);
      if (cancel) return;
      setNews(dedupeByUrl([...proxyNews.flat(), ...companyNews]));
    })();
    return () => {
      cancel = true;
    };
  }, [h]);

  const trajectory = useMemo(
    () =>
      h ? h.valuations.map((v) => ({ quarter: v.quarter, value: v.value })) : [],
    [h],
  );

  if (!h) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-muted">We can't find that holding.</p>
        <Link to="/investments" className="link-forest mt-2 inline-block text-sm font-semibold">
          Back to investments
        </Link>
      </div>
    );
  }

  const gain = holdingGain(h);
  const up = gain.abs >= 0;

  return (
    <div className="space-y-8">
      <Hero
        eyebrow={`${h.sector} · ${h.stage}`}
        title={h.name}
        subtitle={h.thesis}
        backgroundImage={BACKGROUNDS.investmentDetail}
        right={
          <div className="flex items-center gap-3">
            <CompanyLogo domain={h.domain} name={h.name} size={72} className="bg-white/90" />
          </div>
        }
      />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Invested" value={formatCurrency(h.invested)} />
        <Stat label="Current mark" value={formatCurrency(latestValuation(h))} />
        <Stat
          label="Gain"
          value={formatCurrency(gain.abs)}
          tone={up ? 'up' : 'down'}
        />
        <Stat label="Return" value={formatPct(gain.pct)} tone={up ? 'up' : 'down'} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Quarterly valuations</h2>
            <span className="chip-neutral">{h.valuations.length} quarters</span>
          </div>
          <ValueArea rows={trajectory} height={300} />
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Proxy tickers</h2>
          <p className="text-sm text-muted">Rough sentiment signal between quarterly marks.</p>
          <div className="mt-4 space-y-4">
            {h.proxyTickers.map((t) => (
              <div key={t} className="rounded-xl border border-line bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display font-semibold">{t}</span>
                  <ProxyQuote ticker={t} size="md" />
                </div>
                <Sparkline ticker={t} height={44} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-3 font-display text-lg font-bold">Thesis</h2>
          <p className="text-sm leading-relaxed text-ink/80">{h.thesis}</p>
          {h.risks && h.risks.length > 0 && (
            <>
              <h3 className="mt-5 font-display text-sm font-semibold uppercase tracking-wide text-muted">
                Risks we're watching
              </h3>
              <ul className="mt-2 space-y-1.5">
                {h.risks.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    {r}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-display text-base font-semibold">Details</h3>
          <dl className="mt-3 space-y-2 text-sm">
            <DRow k="Domain" v={h.domain} />
            <DRow k="Sector" v={h.sector} />
            <DRow k="Stage" v={h.stage} />
            <DRow k="Entered" v={h.entryDate} />
            <DRow k="Proxies" v={h.proxyTickers.join(', ')} />
          </dl>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Latest news</h2>
        {news === null ? (
          <div className="card p-6 text-sm text-muted">Gathering headlines…</div>
        ) : news.length === 0 ? (
          <div className="card p-6 text-sm text-muted">
            No fresh news for {h.name} or its proxies right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {news.slice(0, 8).map((a) => (
              <NewsItem key={a.id} a={a} context={a.ticker ?? h.name} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'up' | 'down';
}) {
  return (
    <div className="card p-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </div>
      <div
        className={`mt-1 font-display text-2xl font-bold ${
          tone === 'up' ? 'text-camel-700' : tone === 'down' ? 'text-coral' : 'text-ink'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function DRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line/80 py-1.5 last:border-none">
      <dt className="text-xs uppercase tracking-[0.12em] text-muted">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  );
}
