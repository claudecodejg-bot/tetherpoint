import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import Brand from './Brand';

const LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/investments', label: 'Investments' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/ideas', label: 'Ideas' },
  { to: '/arena', label: 'Arena' },
  { to: '/news', label: 'News' },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 md:px-6">
        <Brand />
        <nav className="flex items-center gap-1 md:gap-2">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                clsx(
                  'rounded-full px-3 py-1.5 text-sm font-medium transition md:px-4',
                  isActive
                    ? 'bg-forest-500 text-white shadow-card'
                    : 'text-muted hover:bg-forest-50 hover:text-forest-700',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
