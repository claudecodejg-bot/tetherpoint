import { useMemo, useState } from 'react';
import Hero from '../components/Hero';
import IdeaCard from '../components/IdeaCard';
import { useData } from '../state/DataContext';
import { formatCurrency } from '../lib/portfolio';
import { BACKGROUNDS } from '../data/backgrounds';

export default function Ideas() {
  const { ideas } = useData();
  const [pitcher, setPitcher] = useState<string>('all');
  const pitchers = useMemo(
    () => Array.from(new Set(ideas.ideas.map((i) => i.pitcher))).sort(),
    [ideas],
  );

  const rows = useMemo(() => {
    const filtered = pitcher === 'all' ? ideas.ideas : ideas.ideas.filter((i) => i.pitcher === pitcher);
    return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  }, [ideas, pitcher]);

  const totalTarget = ideas.ideas.reduce((s, i) => s + i.targetSize, 0);

  return (
    <div className="space-y-8">
      <Hero
        eyebrow="Pipeline"
        title="What we're socializing."
        subtitle={`${ideas.ideas.length} live ideas · ${formatCurrency(totalTarget, { compact: true })} of target allocation up for discussion.`}
        backgroundImage={BACKGROUNDS.ideas}
      />

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Pitched by
        </span>
        <select
          value={pitcher}
          onChange={(e) => setPitcher(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
        >
          <option value="all">Everyone</option>
          {pitchers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <div className="ml-auto text-xs text-muted">Click any idea to open the discussion thread.</div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((i) => (
          <IdeaCard key={i.slug} idea={i} />
        ))}
      </div>
    </div>
  );
}
