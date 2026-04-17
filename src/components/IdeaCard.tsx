import { Link } from 'react-router-dom';
import type { Idea } from '../types';
import CompanyLogo from './CompanyLogo';
import { formatCurrency } from '../lib/portfolio';

const PITCHER_COLORS: Record<string, string> = {
  Priya: '#2E6547',
  Marcus: '#C69645',
  Sam: '#8F3B32',
  Alex: '#6E7A3C',
  Jordan: '#A87A30',
};

export default function IdeaCard({ idea }: { idea: Idea }) {
  const color = PITCHER_COLORS[idea.pitcher] ?? '#2E6547';
  return (
    <Link
      to={`/ideas/${idea.slug}`}
      className="card group block overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-pop"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo domain={idea.domain} name={idea.title} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-semibold leading-tight text-ink">
              {idea.title}
            </h3>
            <span className="chip-camel">{idea.sector}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {idea.stage} · target {formatCurrency(idea.targetSize, { compact: true })}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-snug text-muted">{idea.thesis}</p>

      {idea.highlights && idea.highlights.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {idea.highlights.slice(0, 3).map((h) => (
            <li key={h} className="flex items-start gap-2 text-xs text-ink/80">
              <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-camel-500" />
              {h}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
        <div className="flex items-center gap-2 text-muted">
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
            style={{ backgroundColor: color }}
          >
            {idea.pitcher.charAt(0)}
          </span>
          Pitched by {idea.pitcher}
        </div>
        <time className="text-muted">{idea.date}</time>
      </div>
    </Link>
  );
}
