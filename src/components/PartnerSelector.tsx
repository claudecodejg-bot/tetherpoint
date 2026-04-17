import { useEffect, useState } from 'react';
import members from '../data/members.json';
import { loadPartner, savePartner } from '../lib/fomo';

interface Props {
  onChange?: (partner: string | null) => void;
  compact?: boolean;
}

export default function PartnerSelector({ onChange, compact = false }: Props) {
  const [partner, setPartner] = useState<string | null>(null);

  useEffect(() => {
    const cached = loadPartner();
    if (cached) {
      setPartner(cached);
      onChange?.(cached);
    }
  }, [onChange]);

  const pick = (name: string | null) => {
    setPartner(name);
    if (name) savePartner(name);
    onChange?.(name);
  };

  const first = members.members[0].name.split(' ')[0];
  const selected = members.members.find((m) => m.name.split(' ')[0] === partner);

  return (
    <div className={compact ? 'flex items-center gap-2' : 'flex items-center gap-3'}>
      {!compact && (
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Playing as
        </span>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {members.members.map((m) => {
          const firstName = m.name.split(' ')[0];
          const active = partner === firstName;
          return (
            <button
              key={m.name}
              onClick={() => pick(active ? null : firstName)}
              className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'border-transparent text-white shadow-card'
                  : 'border-line bg-white/80 text-muted hover:border-forest-200 hover:text-ink'
              }`}
              style={active ? { backgroundColor: m.color } : undefined}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: active ? 'rgba(255,255,255,0.25)' : m.color }}
              >
                {m.initials}
              </span>
              {firstName}
            </button>
          );
        })}
      </div>
      {!partner && !compact && (
        <span className="text-[11px] text-muted">
          pick a seat · (default: {first})
        </span>
      )}
      {selected && !compact && (
        <span className="text-[11px] text-muted">· {selected.role}</span>
      )}
    </div>
  );
}
