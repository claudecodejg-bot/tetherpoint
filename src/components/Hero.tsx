import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  backgroundImage?: string;
}

export default function Hero({ eyebrow, title, subtitle, right, backgroundImage }: Props) {
  return (
    <section className="relative overflow-hidden rounded-3xl text-white shadow-pop">
      {/* Photographic base layer */}
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          decoding="async"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      )}
      {/* Directional overlay — dark on the left to protect text, nearly clear on the right so the photo is vivid */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-forest-900/90 via-forest-900/55 to-forest-900/10"
      />
      {/* Whisper of camel gold in the corner to keep the brand continuity */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-camel-500/25"
      />
      {/* Gentle bottom vignette for edge polish */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-forest-900/35 via-transparent to-transparent"
      />
      <div aria-hidden className="absolute inset-0 bg-grid opacity-10 mix-blend-overlay" />
      <div
        aria-hidden
        className="absolute -top-24 -right-16 h-80 w-80 rounded-full bg-camel-300/25 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-forest-400/40 blur-3xl"
      />
      <div className="relative flex flex-col gap-8 p-8 md:flex-row md:items-end md:justify-between md:p-12">
        <div className="max-w-2xl">
          {eyebrow && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-white/90 backdrop-blur">
              {eyebrow}
            </div>
          )}
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] md:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 max-w-xl text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)] md:text-lg">
              {subtitle}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </section>
  );
}
