import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
  hint?: string;
  to?: string;
}

export default function StatCard({ label, value, delta, deltaTone = 'neutral', icon, hint, to }: Props) {
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        {icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-500">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 stat-number">{value}</div>
      <div className="mt-2 flex items-center gap-2">
        {delta && (
          <span
            className={clsx(
              'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
              deltaTone === 'up' && 'bg-camel-50 text-camel-700',
              deltaTone === 'down' && 'bg-coral/10 text-coral',
              deltaTone === 'neutral' && 'bg-line text-muted',
            )}
          >
            {delta}
          </span>
        )}
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="card block p-5 text-left transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-forest-100"
      >
        {body}
      </Link>
    );
  }

  return <div className="card p-5">{body}</div>;
}
