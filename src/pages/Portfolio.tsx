import { useMemo } from 'react';
import Hero from '../components/Hero';
import StatCard from '../components/StatCard';
import PortfolioPie from '../components/PortfolioPie';
import PnLBar from '../components/PnLBar';
import ValueArea from '../components/ValueArea';
import { useData } from '../state/DataContext';
import {
  formatCurrency,
  formatPct,
  holdingGain,
  investedTotal,
  latestValuation,
  portfolioTrajectory,
  quarterChange,
  totalValue,
  weightsByHolding,
  weightsBySector,
} from '../lib/portfolio';
import { BACKGROUNDS } from '../data/backgrounds';

export default function PortfolioPage() {
  const { portfolio } = useData();
  const total = totalValue(portfolio);
  const invested = investedTotal(portfolio);
  const qc = quarterChange(portfolio);

  const trajectory = useMemo(() => portfolioTrajectory(portfolio), [portfolio]);
  const holdingWeights = useMemo(
    () =>
      weightsByHolding(portfolio).map((r) => ({
        label: r.name,
        value: r.value,
        weight: r.weight,
      })),
    [portfolio],
  );
  const sectorWeights = useMemo(
    () =>
      weightsBySector(portfolio).map((r) => ({
        label: r.sector,
        value: r.value,
        weight: r.weight,
      })),
    [portfolio],
  );

  const pnl = useMemo(
    () =>
      portfolio.holdings
        .map((h) => ({ name: h.name, gain: holdingGain(h).abs }))
        .sort((a, b) => b.gain - a.gain),
    [portfolio],
  );

  const best = [...portfolio.holdings].sort((a, b) => holdingGain(b).pct - holdingGain(a).pct)[0];
  const worst = [...portfolio.holdings].sort((a, b) => holdingGain(a).pct - holdingGain(b).pct)[0];
  const unrealized = portfolio.holdings.reduce((s, h) => s + (latestValuation(h) - h.invested), 0);

  return (
    <div className="space-y-8">
      <Hero
        eyebrow={`Portfolio · ${portfolio.asOfQuarter}`}
        title="How the book looks this quarter."
        subtitle="Concentration, returns, and trajectory — updated from the last internal mark."
        backgroundImage={BACKGROUNDS.portfolio}
      />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Portfolio value"
          value={formatCurrency(total)}
          delta={formatPct(qc.pct)}
          deltaTone={qc.pct >= 0 ? 'up' : 'down'}
          hint="incl. cash"
        />
        <StatCard label="Capital deployed" value={formatCurrency(invested)} />
        <StatCard
          label="Unrealized gain"
          value={formatCurrency(unrealized)}
          delta={formatPct((unrealized / Math.max(1, invested)) * 100)}
          deltaTone={unrealized >= 0 ? 'up' : 'down'}
        />
        <StatCard
          label="Best mover"
          value={best?.name ?? '—'}
          delta={best ? formatPct(holdingGain(best).pct) : undefined}
          deltaTone="up"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-2 font-display text-lg font-bold">Portfolio value over time</h2>
          <p className="text-sm text-muted">Sum of last-known marks plus cash reserve per quarter.</p>
          <ValueArea rows={trajectory} height={300} />
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Weight by holding</h2>
          <PortfolioPie rows={holdingWeights} height={260} />
          <ul className="mt-2 space-y-1 text-xs text-muted">
            {holdingWeights.slice(0, 5).map((r) => (
              <li key={r.label} className="flex items-center justify-between">
                <span className="truncate text-ink/80">{r.label}</span>
                <span>{r.weight.toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Gain / loss by holding</h2>
          <p className="text-sm text-muted">Mark minus capital invested. Sorted best to worst.</p>
          <PnLBar rows={pnl} height={360} />
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Sector exposure</h2>
          <PortfolioPie rows={sectorWeights} height={220} />
          <ul className="mt-2 space-y-1 text-xs text-muted">
            {sectorWeights.map((r) => (
              <li key={r.label} className="flex items-center justify-between">
                <span className="truncate text-ink/80">{r.label}</span>
                <span>{r.weight.toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line p-5">
          <h2 className="font-display text-lg font-bold">Holdings table</h2>
          <p className="text-sm text-muted">All positions at latest mark.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-canvas/60 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3 text-left font-semibold">Company</th>
                <th className="px-5 py-3 text-left font-semibold">Sector</th>
                <th className="px-5 py-3 text-right font-semibold">Invested</th>
                <th className="px-5 py-3 text-right font-semibold">Mark</th>
                <th className="px-5 py-3 text-right font-semibold">Gain</th>
                <th className="px-5 py-3 text-right font-semibold">Return</th>
                <th className="px-5 py-3 text-right font-semibold">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {portfolio.holdings.map((h) => {
                const g = holdingGain(h);
                const val = latestValuation(h);
                const weight = (val / total) * 100;
                return (
                  <tr key={h.slug} className="transition hover:bg-forest-50/40">
                    <td className="px-5 py-3 font-semibold text-ink">{h.name}</td>
                    <td className="px-5 py-3 text-muted">{h.sector}</td>
                    <td className="px-5 py-3 text-right">{formatCurrency(h.invested)}</td>
                    <td className="px-5 py-3 text-right">{formatCurrency(val)}</td>
                    <td className={`px-5 py-3 text-right ${g.abs >= 0 ? 'text-camel-700' : 'text-coral'}`}>
                      {formatCurrency(g.abs)}
                    </td>
                    <td className={`px-5 py-3 text-right font-semibold ${g.pct >= 0 ? 'text-camel-700' : 'text-coral'}`}>
                      {formatPct(g.pct)}
                    </td>
                    <td className="px-5 py-3 text-right">{weight.toFixed(1)}%</td>
                  </tr>
                );
              })}
              <tr className="bg-forest-50/40">
                <td className="px-5 py-3 font-semibold text-ink">Cash reserve</td>
                <td className="px-5 py-3 text-muted">Cash</td>
                <td className="px-5 py-3 text-right">—</td>
                <td className="px-5 py-3 text-right">{formatCurrency(portfolio.cashReserve)}</td>
                <td className="px-5 py-3 text-right">—</td>
                <td className="px-5 py-3 text-right">—</td>
                <td className="px-5 py-3 text-right">
                  {((portfolio.cashReserve / total) * 100).toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {worst && (
        <section className="card p-5 text-sm text-muted">
          Laggard to revisit: <span className="font-semibold text-ink">{worst.name}</span> at{' '}
          <span className={holdingGain(worst).pct >= 0 ? 'text-camel-700' : 'text-coral'}>
            {formatPct(holdingGain(worst).pct)}
          </span>{' '}
          since entry.
        </section>
      )}
    </div>
  );
}
