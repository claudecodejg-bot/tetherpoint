import type { PartnerScore } from '../lib/fomo';
import members from '../data/members.json';

interface Props {
  rows: PartnerScore[];
  ideaTitles: Record<string, string>;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ rows, ideaTitles }: Props) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.total)));
  return (
    <div className="space-y-3">
      {rows.map((row, i) => {
        const member = members.members.find(
          (m) => m.name.split(' ')[0] === row.partner,
        );
        const color = member?.color ?? '#2E6547';
        const initials = member?.initials ?? row.partner.slice(0, 2).toUpperCase();
        const barPct = Math.round((Math.abs(row.total) / max) * 100);
        const up = row.total >= 0;
        return (
          <div
            key={row.partner}
            className="card relative overflow-hidden p-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold text-muted">
                  {MEDALS[i] ?? `#${i + 1}`}
                </span>
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white shadow-card"
                  style={{ backgroundColor: color }}
                >
                  {initials}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-ink">{row.partner}</h3>
                  <span
                    className={`font-display text-2xl font-bold ${
                      up ? 'text-forest-700' : 'text-rust'
                    }`}
                  >
                    {up ? '+' : ''}
                    {row.total}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted">
                  {member?.focus ?? ''}
                  {row.bestCallIdeaSlug && row.bestCallPoints > 0 && (
                    <>
                      {' · '}
                      <span className="text-ink/80">
                        best: <span className="font-semibold">{ideaTitles[row.bestCallIdeaSlug] ?? row.bestCallIdeaSlug}</span>
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full ${up ? 'bg-forest-500' : 'bg-rust'}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                  <span>
                    🎯 <span className="font-semibold text-ink">{row.hits}</span> hits
                  </span>
                  <span>
                    🛡️ <span className="font-semibold text-ink">{row.goodPasses}</span> good passes
                  </span>
                  <span>
                    🔥 <span className="font-semibold text-ink">{row.fomoMisses}</span> saw FOMO
                  </span>
                  <span>
                    🧊 <span className="font-semibold text-ink">{row.duds}</span> saw duds
                  </span>
                  <span>
                    avg conviction <span className="font-semibold text-ink">{row.averageConviction.toFixed(1)}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
