import type { Holding, Portfolio } from '../types';

export function latestValuation(h: Holding): number {
  return h.valuations.length ? h.valuations[h.valuations.length - 1].value : h.invested;
}

export function totalValue(p: Portfolio): number {
  return p.holdings.reduce((s, h) => s + latestValuation(h), 0) + p.cashReserve;
}

export function investedTotal(p: Portfolio): number {
  return p.holdings.reduce((s, h) => s + h.invested, 0);
}

export function holdingGain(h: Holding): { abs: number; pct: number } {
  const abs = latestValuation(h) - h.invested;
  const pct = h.invested === 0 ? 0 : (abs / h.invested) * 100;
  return { abs, pct };
}

export function weightsByHolding(p: Portfolio): { slug: string; name: string; weight: number; value: number; sector: string }[] {
  const total = totalValue(p);
  const rows = p.holdings.map((h) => ({
    slug: h.slug,
    name: h.name,
    sector: h.sector,
    value: latestValuation(h),
    weight: total === 0 ? 0 : (latestValuation(h) / total) * 100,
  }));
  return rows.sort((a, b) => b.weight - a.weight);
}

export function weightsBySector(p: Portfolio): { sector: string; value: number; weight: number }[] {
  const total = totalValue(p);
  const map = new Map<string, number>();
  for (const h of p.holdings) {
    map.set(h.sector, (map.get(h.sector) ?? 0) + latestValuation(h));
  }
  const cash = p.cashReserve;
  if (cash > 0) map.set('Cash', (map.get('Cash') ?? 0) + cash);
  const rows = Array.from(map.entries()).map(([sector, value]) => ({
    sector,
    value,
    weight: total === 0 ? 0 : (value / total) * 100,
  }));
  return rows.sort((a, b) => b.weight - a.weight);
}

export function portfolioTrajectory(p: Portfolio): { quarter: string; value: number }[] {
  const quarters = Array.from(new Set(p.holdings.flatMap((h) => h.valuations.map((v) => v.quarter)))).sort();
  return quarters.map((q) => {
    const holdingsSum = p.holdings.reduce((s, h) => {
      const vals = h.valuations.filter((v) => v.quarter <= q);
      if (!vals.length) return s;
      return s + vals[vals.length - 1].value;
    }, 0);
    return { quarter: q, value: holdingsSum + p.cashReserve };
  });
}

export function formatCurrency(n: number, opts: { compact?: boolean } = {}): string {
  if (opts.compact) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(n);
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function formatPct(n: number, digits = 1): string {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(digits)}%`;
}

export function quarterChange(p: Portfolio): { abs: number; pct: number } {
  const traj = portfolioTrajectory(p);
  if (traj.length < 2) return { abs: 0, pct: 0 };
  const last = traj[traj.length - 1].value;
  const prev = traj[traj.length - 2].value;
  const abs = last - prev;
  return { abs, pct: prev === 0 ? 0 : (abs / prev) * 100 };
}
