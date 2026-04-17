import { useMemo, useState } from 'react';
import Hero from '../components/Hero';
import HoldingCard from '../components/HoldingCard';
import { useData } from '../state/DataContext';
import { formatCurrency, holdingGain, investedTotal } from '../lib/portfolio';
import { BACKGROUNDS } from '../data/backgrounds';

export default function Investments() {
  const { portfolio } = useData();
  const [sector, setSector] = useState<string>('all');
  const [sort, setSort] = useState<'mark' | 'gain' | 'alpha' | 'recent'>('gain');

  const sectors = useMemo(
    () => Array.from(new Set(portfolio.holdings.map((h) => h.sector))).sort(),
    [portfolio],
  );

  const rows = useMemo(() => {
    const filtered =
      sector === 'all'
        ? portfolio.holdings
        : portfolio.holdings.filter((h) => h.sector === sector);
    const sorted = [...filtered].sort((a, b) => {
      if (sort === 'alpha') return a.name.localeCompare(b.name);
      if (sort === 'recent') return b.entryDate.localeCompare(a.entryDate);
      if (sort === 'mark')
        return (
          b.valuations[b.valuations.length - 1].value -
          a.valuations[a.valuations.length - 1].value
        );
      return holdingGain(b).pct - holdingGain(a).pct;
    });
    return sorted;
  }, [portfolio, sector, sort]);

  return (
    <div className="space-y-8">
      <Hero
        eyebrow="Current investments"
        title={`${portfolio.holdings.length} companies in the book.`}
        subtitle={`${formatCurrency(investedTotal(portfolio))} deployed across ${sectors.length} sectors. Click any card for the full story.`}
        backgroundImage={BACKGROUNDS.investments}
      />

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Sector
          </span>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
          >
            <option value="all">All sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Sort by
          </span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
          >
            <option value="gain">Gain %</option>
            <option value="mark">Current mark</option>
            <option value="alpha">Name</option>
            <option value="recent">Entry date</option>
          </select>
        </div>
        <div className="ml-auto text-xs text-muted">
          Showing {rows.length} of {portfolio.holdings.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((h) => (
          <HoldingCard key={h.slug} h={h} />
        ))}
      </div>
    </div>
  );
}
