import { useState } from 'react';

interface Props {
  value?: number;
  onChange: (conviction: 1 | 2 | 3 | 4 | 5, note?: string) => void;
  disabled?: boolean;
  locked?: boolean;
  existingNote?: string;
}

const LEVELS = [
  { n: 1, emoji: '😴', label: 'Pass' },
  { n: 2, emoji: '🤔', label: 'Skeptical' },
  { n: 3, emoji: '🤨', label: 'Maybe' },
  { n: 4, emoji: '😯', label: 'Interested' },
  { n: 5, emoji: '🤩', label: 'Send it' },
] as const;

export default function ConvictionPicker({
  value,
  onChange,
  disabled,
  locked,
  existingNote,
}: Props) {
  const [note, setNote] = useState(existingNote ?? '');
  const [pending, setPending] = useState<number | null>(null);

  const commit = (n: number, noteValue: string) => {
    onChange(n as 1 | 2 | 3 | 4 | 5, noteValue || undefined);
  };

  return (
    <div className="rounded-2xl border border-camel-200 bg-camel-50/60 p-4">
      <div className="flex items-baseline justify-between">
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-camel-700">
            Your conviction
          </h4>
          <p className="mt-0.5 text-[11px] text-muted">
            {locked
              ? 'This idea is resolved — ratings are locked.'
              : 'Lock in how strongly you feel. You can still change it until the idea is resolved.'}
          </p>
        </div>
        {value && !locked && (
          <span className="chip-camel text-[10px]">
            Saved · {LEVELS.find((l) => l.n === value)?.label}
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {LEVELS.map((l) => {
          const active = (pending ?? value) === l.n;
          return (
            <button
              key={l.n}
              disabled={disabled || locked}
              onClick={() => {
                setPending(l.n);
                commit(l.n, note);
              }}
              className={`group flex flex-col items-center gap-1 rounded-xl border px-2 py-3 transition ${
                active
                  ? 'border-forest-500 bg-white shadow-card'
                  : 'border-line bg-white/70 hover:border-camel-300 hover:bg-white'
              } ${locked || disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              title={l.label}
            >
              <span className="text-2xl transition group-hover:scale-110">{l.emoji}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                {l.label}
              </span>
              <span className="text-[10px] font-bold text-forest-700">{l.n}</span>
            </button>
          );
        })}
      </div>
      {!locked && (
        <label className="mt-3 block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Leave a breadcrumb (optional)
          </span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => value && commit(value, note)}
            placeholder="One line — why this number?"
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
            disabled={disabled}
          />
        </label>
      )}
    </div>
  );
}
