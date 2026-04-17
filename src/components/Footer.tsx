export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-white/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex flex-col gap-1 text-xs text-muted">
          <span>© {year} Tetherpoint Capital Ventures · Internal use only</span>
          <span>Data as of the latest quarterly mark · Proxy quotes via Finnhub</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-px w-8 bg-camel-400/60 md:hidden" aria-hidden />
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-gradient text-[10px] font-extrabold text-white shadow-card">
            SS
          </span>
          <span className="text-sm font-bold uppercase tracking-[0.18em] text-ink">
            Designed by <span className="text-camel-600">SS Incorporated</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
