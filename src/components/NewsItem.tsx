import type { NewsArticle } from '../types';

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const hr = Math.floor(ms / (60 * 60 * 1000));
  if (hr < 1) return 'just now';
  if (hr < 24) return `${hr}h ago`;
  const d = Math.floor(hr / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function NewsItem({ a, context }: { a: NewsArticle; context?: string }) {
  return (
    <a
      href={a.url}
      target="_blank"
      rel="noreferrer noopener"
      className="card flex gap-3 overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-pop"
    >
      {a.image && (
        <div className="hidden w-36 shrink-0 overflow-hidden sm:block">
          <img src={a.image} alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
      )}
      <div className="flex-1 p-4">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
          <span>{a.source}</span>
          {context && (
            <>
              <span className="text-line">·</span>
              <span className="text-forest-600">{context}</span>
            </>
          )}
          <span className="text-line">·</span>
          <time>{timeAgo(a.publishedAt)}</time>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
          {a.title}
        </h3>
        {a.summary && (
          <p className="mt-1 line-clamp-2 text-xs leading-snug text-muted">{a.summary}</p>
        )}
      </div>
    </a>
  );
}
