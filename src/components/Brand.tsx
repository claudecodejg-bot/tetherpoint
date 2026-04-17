import { Link } from 'react-router-dom';

export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient shadow-pop transition group-hover:shadow-[0_14px_34px_rgba(20,37,26,0.28)]">
        {/* Tether-knot mark: central hub with four radiating tethers to satellite investments */}
        <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden>
          <g stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.95">
            <path d="M24 24 Q18 18 11 11" />
            <path d="M24 24 Q30 18 37 11" />
            <path d="M24 24 Q18 30 11 37" />
            <path d="M24 24 Q30 30 37 37" />
          </g>
          <g fill="white">
            <circle cx="11" cy="11" r="2.4" />
            <circle cx="37" cy="11" r="2.4" />
            <circle cx="11" cy="37" r="2.4" />
            <circle cx="37" cy="37" r="2.4" />
          </g>
          <circle cx="24" cy="24" r="5" fill="white" />
          <circle cx="24" cy="24" r="2.2" fill="#2E6547" />
        </svg>
      </span>
      {!compact && (
        <div className="flex flex-col leading-[1.05]">
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink md:text-[26px]">
            Tetherpoint
          </span>
          <span className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.22em] text-camel-600">
            Capital Ventures
          </span>
        </div>
      )}
    </Link>
  );
}
