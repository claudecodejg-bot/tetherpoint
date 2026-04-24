import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import Hero from '../components/Hero';
import StatCard from '../components/StatCard';
import HoldingCard from '../components/HoldingCard';
import IdeaCard from '../components/IdeaCard';
import NewsItem from '../components/NewsItem';
import MemberRoster from '../components/MemberRoster';
import PortfolioPie from '../components/PortfolioPie';
import { useData } from '../state/DataContext';
import {
  formatCurrency,
  formatPct,
  holdingGain,
  quarterChange,
  totalValue,
  weightsByHolding,
} from '../lib/portfolio';
import type { NewsArticle } from '../types';
import { getCompanyNews } from '../lib/finnhub';
import { BACKGROUNDS } from '../data/backgrounds';
import { searchNews, dedupeByUrl } from '../lib/googleNews';

export default function Dashboard() {
  const { portfolio, ideas } = useData();
  const total = totalValue(portfolio);
  const change = quarterChange(portfolio);
  const holdings = [...portfolio.holdings].sort(
    (a, b) => holdingGain(b).pct - holdingGain(a).pct,
  );
  const topMovers = holdings.slice(0, 3);
  const latestIdeas = [...ideas.ideas]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  const weightRows = useMemo(
    () =>
      weightsByHolding(portfolio).map((r) => ({
        label: r.name,
        value: r.value,
        weight: r.weight,
      })),
    [portfolio],
  );

  const [news, setNews] = useState<NewsArticle[]>([]);
  useEffect(() => {
    let cancel = false;
    const load = async () => {
      const sample = portfolio.holdings.slice(0, 3);
      const batches = await Promise.all(
        sample.map(async (h) => {
          const t = h.proxyTickers[0];
          const [f, g] = await Promise.all([
            t ? getCompanyNews(t) : Promise.resolve([]),
            searchNews(h.name),
          ]);
          return [...f, ...g].map((a) => ({ ...a, holdingSlug: h.slug }));
        }),
      );
      if (cancel) return;
      setNews(dedupeByUrl(batches.flat()).slice(0, 4));
    };
    void load();
    return () => {
      cancel = true;
    };
  }, [portfolio]);

  return (
    <div className="space-y-10">
      <Hero
        eyebrow={`As of ${portfolio.asOfQuarter}`}
        title="The shared book for Tetherpoint Capital Ventures."
        subtitle="One view of every investment we've made, every idea still on the table, and every headline that might matter this week."
        backgroundImage={BACKGROUNDS.dashboard}
        right={
          <div className="hidden w-72 md:block">
            <div className="rounded-2xl bg-white/20 p-4 backdrop-blur">
              <div className="text-xs uppercase tracking-[0.14em] text-white/80">
                Total portfolio value
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-white">
                {formatCurrency(total)}
              </div>
              <div className="mt-2 text-sm text-white/80">
                {change.abs >= 0 ? '▲' : '▼'} {formatPct(change.pct)} this quarter
              </div>
            </div>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total value"
          value={formatCurrency(total)}
          delta={formatPct(change.pct)}
          deltaTone={change.pct >= 0 ? 'up' : 'down'}
          hint="incl. cash"
          icon={<span className="font-display font-bold">$</span>}
        />
        <StatCard
          label="Holdings"
          value={`${portfolio.holdings.length}`}
          hint={`${new Set(portfolio.holdings.map((h) => h.sector)).size} sectors`}
          icon={<span className="font-display font-bold">#</span>}
        />
        <StatCard
          label="Cash reserve"
          value={formatCurrency(portfolio.cashReserve)}
          hint="dry powder"
          icon={<span className="font-display font-bold">◻</span>}
        />
        <StatCard
          label="Open ideas"
          value={`${ideas.ideas.filter((i) => i.status === 'open').length}`}
          hint="in pipeline · click to filter"
          icon={<span className="font-display font-bold">★</span>}
          to="/ideas?status=open"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Top movers this quarter</h2>
              <p className="text-sm text-muted">Proxy-ticker performance alongside our last mark.</p>
            </div>
            <Link to="/investments" className="text-sm font-semibold link-forest">
              All investments →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {topMovers.map((h) => (
              <HoldingCard key={h.slug} h={h} />
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Weight by holding</h2>
          <p className="text-sm text-muted">Including cash reserve.</p>
          <PortfolioPie rows={weightRows} height={240} />
          <div className="mt-3 space-y-1.5 text-xs text-muted">
            <Link to="/portfolio" className="link-forest font-semibold">
              Open portfolio view →
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Latest ideas in the pipeline</h2>
            <Link to="/ideas" className="text-sm font-semibold link-forest">
              All ideas →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {latestIdeas.map((i) => (
              <IdeaCard key={i.slug} idea={i} />
            ))}
          </div>
        </div>
        <MemberRoster />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Fresh headlines</h2>
          <Link to="/news" className="text-sm font-semibold link-forest">
            Full feed →
          </Link>
        </div>
        {news.length === 0 ? (
          <div className="card p-6 text-sm text-muted">
            Loading news for your proxy tickers and holdings… (no results here yet means the
            Finnhub key isn’t set or the network blocked the feed).
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {news.map((a) => {
              const h = portfolio.holdings.find((x) => x.slug === a.holdingSlug);
              return <NewsItem key={a.id} a={a} context={h?.name} />;
            })}
          </div>
        )}
      </section>
    </div>
  );
}
