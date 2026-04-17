import { useState } from 'react';
import Brand from './Brand';
import { BACKGROUNDS } from '../data/backgrounds';

interface Props {
  onSubmit: (pass: string) => void | Promise<void>;
  error: string | null;
  loading: boolean;
}

export default function PassphraseGate({ onSubmit, error, loading }: Props) {
  const [pass, setPass] = useState('');
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4">
      {/* Cinematic aerial backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BACKGROUNDS.gate})` }}
      />
      {/* Light forest + camel wash — the card gives its own contrast; let the photo show */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-forest-900/45 via-forest-800/25 to-camel-500/20"
      />
      <div className="absolute top-6 left-6 text-white [&_*]:text-white">
        <Brand />
      </div>
      <div className="relative w-full max-w-md">
        <div className="card p-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-camel-100 bg-camel-50 px-3 py-1 text-xs font-medium text-camel-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-camel-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-camel-500" />
              </span>
              Secure partner access
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
              Welcome back, partner.
            </h1>
            <p className="mt-2 text-sm text-muted">
              Enter the Tetherpoint passphrase to unlock the portfolio.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!loading && pass.length > 0) void onSubmit(pass);
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Passphrase
              </span>
              <input
                type="password"
                autoFocus
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-forest-400 focus:ring-4 focus:ring-forest-100"
                placeholder="••••••••••••"
                autoComplete="current-password"
              />
            </label>
            {error && (
              <div className="rounded-xl border border-coral/30 bg-coral/5 px-3 py-2 text-sm text-coral">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading || pass.length === 0}
              className="w-full rounded-xl bg-brand-gradient px-4 py-3 text-sm font-semibold text-white shadow-card transition hover:shadow-pop disabled:opacity-60"
            >
              {loading ? 'Unlocking…' : 'Unlock'}
            </button>
          </form>
          <p className="mt-6 text-[11px] leading-relaxed text-muted">
            Data is AES-GCM encrypted with a shared passphrase. Decryption happens in your
            browser — nothing is sent to a server. This is casual-snooping protection, not
            bank-grade security.
          </p>
        </div>
      </div>
    </div>
  );
}
