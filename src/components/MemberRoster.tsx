import members from '../data/members.json';

export default function MemberRoster() {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold">Partners</h3>
        <span className="chip-neutral">{members.members.length} members</span>
      </div>
      <ul className="space-y-3">
        {members.members.map((m) => (
          <li key={m.name} className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-card"
              style={{ backgroundColor: m.color }}
            >
              {m.initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink">{m.name}</div>
              <div className="text-xs text-muted">{m.role} · {m.focus}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
