import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import Hero from '../components/Hero';
import IdeaCard from '../components/IdeaCard';
import { useData } from '../state/DataContext';
import { formatCurrency } from '../lib/portfolio';
import { BACKGROUNDS } from '../data/backgrounds';
import type { IdeaStatus } from '../types';

type StatusFilter = 'all' | IdeaStatus;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'invested', label: 'Invested' },
  { value: 'passed', label: 'Passed' },
];

function parseStatus(raw: string | null): StatusFilter {
  if (raw === 'open' || raw === 'invested' || raw === 'passed' || raw === 'all') return raw;
  return 'all';
}

export default function Ideas() {
  const { ideas } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = parseStatus(searchParams.get('status'));
  const [pitcher, setPitcher] = useState<string>('all');
  const pitchers = useMemo(
    () => Array.from(new Set(ideas.ideas.map((i) => i.pitcher))).sort(),
    [ideas],
  );

  const setStatus = (next: StatusFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('status');
    else params.set('status', next);
    setSearchParams(params, { replace: true });
  };

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = { all: ideas.ideas.length, open: 0, invested: 0, passed: 0 };
    for (const i of ideas.ideas) counts[i.status] += 1;
    return counts;
  }, [ideas]);

  const rows = useMemo(() => {
    let filtered = ideas.ideas;
    if (status !== 'all') filtered = filtered.filter((i) => i.status === status);
    if (pitcher !== 'all') filtered = filtered.filter((i) => i.pitcher === pitcher);
    return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  }, [ideas, status, pitcher]);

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
          Status
        </span>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((opt) => {
            const active = status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={clsx(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition',
                  active
                    ? 'border-forest-400 bg-forest-500 text-white'
                    : 'border-line bg-white text-muted hover:border-forest-300 hover:text-forest-600',
                )}
              >
                {opt.label}
                <span className={clsx('ml-1.5 text-[10px]', active ? 'text-white/80' : 'text-muted/70')}>
                  {statusCounts[opt.value]}
                </span>
              </button>
            );
          })}
        </div>

        <span className="ml-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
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
        <div className="ml-auto text-xs text-muted">
          Showing {rows.length} of {ideas.ideas.length} · click any idea to open the discussion thread.
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card p-8 text-center text-sm text-muted">
          No ideas match this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((i) => (
            <IdeaCard key={i.slug} idea={i} />
          ))}
        </div>
      )}
    </div>
  );
}
