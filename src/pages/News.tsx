import { useEffect, useMemo, useState } from 'react';
import Hero from '../components/Hero';
import NewsItem from '../components/NewsItem';
import { useData } from '../state/DataContext';
import { getCompanyNews } from '../lib/finnhub';
import { dedupeByUrl, searchNews } from '../lib/googleNews';
import type { NewsArticle } from '../types';
import { BACKGROUNDS } from '../data/backgrounds';

export default function News() {
  const { portfolio } = useData();
  const [feed, setFeed] = useState<NewsArticle[] | null>(null);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    let cancel = false;
    (async () => {
      const batches = await Promise.all(
        portfolio.holdings.map(async (h) => {
          const proxyNews = await Promise.all(h.proxyTickers.map((t) => getCompanyNews(t)));
          const companyNews = await searchNews(h.name);
          return [...proxyNews.flat(), ...companyNews].map((a) => ({ ...a, holdingSlug: h.slug }));
        }),
      );
      if (cancel) return;
      setFeed(dedupeByUrl(batches.flat()));
    })();
    return () => {
      cancel = true;
    };
  }, [portfolio]);

  const filtered = useMemo(() => {
    if (!feed) return null;
    if (filter === 'all') return feed;
    return feed.filter((a) => a.holdingSlug === filter);
  }, [feed, filter]);

  return (
    <div className="space-y-8">
      <Hero
        eyebrow="News"
        title="Headlines touching our book."
        subtitle="Live mix of Finnhub company news for our proxy tickers and Google News by company name. Best effort — if the sources are quiet, we stay quiet."
        backgroundImage={BACKGROUNDS.news}
      />

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Holding
        </span>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
        >
          <option value="all">All holdings</option>
          {portfolio.holdings.map((h) => (
            <option key={h.slug} value={h.slug}>
              {h.name}
            </option>
          ))}
        </select>
        <div className="ml-auto text-xs text-muted">
          {filtered ? `${filtered.length} articles` : 'loading…'}
        </div>
      </div>

      {filtered === null ? (
        <div className="card p-6 text-sm text-muted">Gathering the latest headlines…</div>
      ) : filtered.length === 0 ? (
        <div className="card p-6 text-sm text-muted">
          Nothing fresh here yet. Double-check your{' '}
          <code className="rounded bg-forest-50 px-1 py-0.5 text-forest-700">VITE_FINNHUB_KEY</code>
          {' '}or try another holding filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((a) => {
            const h = portfolio.holdings.find((x) => x.slug === a.holdingSlug);
            return <NewsItem key={a.id} a={a} context={h?.name} />;
          })}
        </div>
      )}
    </div>
  );
}
