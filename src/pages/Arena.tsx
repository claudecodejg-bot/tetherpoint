import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import Leaderboard from '../components/Leaderboard';
import PartnerSelector from '../components/PartnerSelector';
import ConvictionPicker from '../components/ConvictionPicker';
import CompanyLogo from '../components/CompanyLogo';
import { useData } from '../state/DataContext';
import members from '../data/members.json';
import { BACKGROUNDS } from '../data/backgrounds';
import {
  OUTCOME_META,
  buildLeaderboard,
  clearLocalRatings,
  loadLocalRatings,
  loadPartner,
  mergeRatings,
  outcomeFor,
  pointsFor,
  ratingsForIdea,
  saveLocalRating,
  type LocalRating,
} from '../lib/fomo';
import type { Idea, Rating } from '../types';
import { formatCurrency } from '../lib/portfolio';

const PARTNER_FIRSTS = members.members.map((m) => m.name.split(' ')[0]);

function OutcomeBadge({ outcome }: { outcome: ReturnType<typeof outcomeFor> }) {
  const meta = OUTCOME_META[outcome];
  const cls =
    outcome === 'hit'
      ? 'bg-forest-500 text-white'
      : outcome === 'dud'
      ? 'bg-rust/90 text-white'
      : outcome === 'fomo'
      ? 'bg-camel-500 text-white'
      : outcome === 'goodpass'
      ? 'bg-forest-700 text-white'
      : 'bg-line text-muted';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${cls}`}
      title={meta.description}
    >
      <span>{meta.icon}</span>
      {meta.label}
    </span>
  );
}

function RatingRow({
  rating,
  outcome,
}: {
  rating: Rating;
  outcome: ReturnType<typeof outcomeFor>;
}) {
  const member = members.members.find((m) => m.name.split(' ')[0] === rating.partner);
  const pts = pointsFor(rating, outcome);
  const up = pts > 0;
  const neutral = pts === 0;
  return (
    <li className="flex items-start gap-3 rounded-xl border border-line bg-white p-3">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
        style={{ backgroundColor: member?.color ?? '#2E6547' }}
      >
        {member?.initials ?? rating.partner.slice(0, 2).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-semibold text-ink">{rating.partner}</div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-forest-700">
              {rating.conviction}/5
            </span>
            {outcome !== 'pending' && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  up
                    ? 'bg-forest-50 text-forest-700'
                    : neutral
                    ? 'bg-line text-muted'
                    : 'bg-rust/10 text-rust'
                }`}
              >
                {pts > 0 ? '+' : ''}
                {pts}
              </span>
            )}
          </div>
        </div>
        {rating.note && (
          <p className="mt-1 text-xs italic leading-snug text-muted">“{rating.note}”</p>
        )}
      </div>
    </li>
  );
}

export default function Arena() {
  const { ideas, ratings } = useData();
  const [currentPartner, setCurrentPartner] = useState<string | null>(null);
  const [localRatings, setLocalRatings] = useState<LocalRating[]>([]);

  useEffect(() => {
    setCurrentPartner(loadPartner());
    setLocalRatings(loadLocalRatings());
  }, []);

  const merged = useMemo(
    () => mergeRatings(ratings, localRatings),
    [ratings, localRatings],
  );

  const leaderboard = useMemo(
    () => buildLeaderboard(ideas, merged, PARTNER_FIRSTS),
    [ideas, merged],
  );

  const ideaTitles = useMemo(
    () => Object.fromEntries(ideas.ideas.map((i) => [i.slug, i.title])),
    [ideas],
  );

  const openIdeas = ideas.ideas.filter((i) => i.status === 'open');
  const resolvedIdeas = ideas.ideas
    .filter((i) => i.status !== 'open')
    .sort((a, b) => (b.realizedAt ?? '').localeCompare(a.realizedAt ?? ''));

  const getMyRating = (slug: string): Rating | undefined => {
    if (!currentPartner) return undefined;
    return merged.ratings.find(
      (r) => r.ideaSlug === slug && r.partner === currentPartner,
    );
  };

  const handleRate = (idea: Idea, conviction: 1 | 2 | 3 | 4 | 5, note?: string) => {
    if (!currentPartner) return;
    const newRating: LocalRating = {
      ideaSlug: idea.slug,
      partner: currentPartner,
      conviction,
      ratedAt: new Date().toISOString().slice(0, 10),
      note,
    };
    saveLocalRating(newRating);
    setLocalRatings((prev) => {
      const others = prev.filter(
        (r) => !(r.ideaSlug === newRating.ideaSlug && r.partner === newRating.partner),
      );
      return [...others, newRating];
    });
  };

  const exportRatings = () => {
    const payload = JSON.stringify({ ratings: localRatings }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tetherpoint-ratings-${currentPartner ?? 'partner'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalRatings = ratings.ratings.length + localRatings.length;
  const totalResolved = resolvedIdeas.length;

  return (
    <div className="space-y-10">
      <Hero
        eyebrow="FOMO Arena"
        title="Partner prescience, scored against time."
        subtitle={`${totalRatings} ratings logged across ${ideas.ideas.length} ideas · ${totalResolved} resolved. Play your conviction, watch the leaderboard, remember who saw it coming.`}
        backgroundImage={BACKGROUNDS.ideaDetail}
      />

      <section className="card p-5">
        <PartnerSelector onChange={setCurrentPartner} />
        {localRatings.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-camel-200 bg-camel-50/60 p-3 text-xs">
            <span className="text-muted">
              You have <span className="font-bold text-camel-700">{localRatings.length}</span>{' '}
              unpublished {localRatings.length === 1 ? 'rating' : 'ratings'} in this browser.
              Export and send them to the keeper to make them canonical.
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={exportRatings}
                className="rounded-full bg-forest-600 px-3 py-1.5 text-xs font-semibold text-white shadow-card hover:bg-forest-700"
              >
                Export my ratings
              </button>
              <button
                onClick={() => {
                  clearLocalRatings();
                  setLocalRatings([]);
                }}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted hover:text-rust"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Leaderboard</h2>
            <p className="text-sm text-muted">
              +2 per perfectly-scored call · -2 for the inverse · open ideas score zero until
              they resolve.
            </p>
          </div>
        </div>
        <Leaderboard rows={leaderboard} ideaTitles={ideaTitles} />
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Live ideas</h2>
            <p className="text-sm text-muted">
              {currentPartner
                ? `Lock in your conviction, ${currentPartner}. The clock is running.`
                : 'Pick a seat above to rate these ideas.'}
            </p>
          </div>
          <span className="chip">{openIdeas.length} open</span>
        </div>
        {openIdeas.length === 0 ? (
          <div className="card p-6 text-sm text-muted">No live ideas right now.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {openIdeas.map((idea) => {
              const mine = getMyRating(idea.slug);
              const slate = ratingsForIdea(merged, idea.slug);
              return (
                <div key={idea.slug} className="card p-5">
                  <div className="flex items-start gap-3">
                    <CompanyLogo domain={idea.domain} name={idea.title} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/ideas/${idea.slug}`}
                          className="font-display text-base font-bold text-ink hover:text-forest-700"
                        >
                          {idea.title}
                        </Link>
                        <span className="chip-camel">{idea.sector}</span>
                      </div>
                      <p className="text-xs text-muted">
                        Pitched by {idea.pitcher} · target{' '}
                        {formatCurrency(idea.targetSize, { compact: true })}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-ink/80">{idea.thesis}</p>
                    </div>
                  </div>
                  <div className="mt-4 text-[11px] text-muted">
                    {slate.length} of {PARTNER_FIRSTS.length} partners have weighed in
                    {slate.length > 0 && (
                      <span className="ml-2 inline-flex -space-x-1.5 align-middle">
                        {slate.map((r) => {
                          const m = members.members.find(
                            (mm) => mm.name.split(' ')[0] === r.partner,
                          );
                          return (
                            <span
                              key={r.partner}
                              className="flex h-5 w-5 items-center justify-center rounded-full border border-white text-[8px] font-bold text-white"
                              style={{ backgroundColor: m?.color ?? '#2E6547' }}
                              title={`${r.partner} · ${r.conviction}/5`}
                            >
                              {r.conviction}
                            </span>
                          );
                        })}
                      </span>
                    )}
                  </div>
                  <div className="mt-4">
                    <ConvictionPicker
                      value={mine?.conviction}
                      existingNote={mine?.note}
                      disabled={!currentPartner}
                      onChange={(c, note) => handleRate(idea, c, note)}
                    />
                    {!currentPartner && (
                      <p className="mt-2 text-[11px] text-muted">
                        Choose your partner seat above to rate.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Ledger of revealed calls</h2>
            <p className="text-sm text-muted">
              Every resolved idea. Who wanted in, who wanted out, and how time graded them.
            </p>
          </div>
          <span className="chip-camel">{resolvedIdeas.length} resolved</span>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {resolvedIdeas.map((idea) => {
            const outcome = outcomeFor(idea);
            const slate = ratingsForIdea(merged, idea.slug).sort(
              (a, b) => b.conviction - a.conviction,
            );
            return (
              <div key={idea.slug} className="card overflow-hidden">
                <div className="flex items-start gap-3 p-5 pb-3">
                  <CompanyLogo domain={idea.domain} name={idea.title} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/ideas/${idea.slug}`}
                        className="font-display text-base font-bold text-ink hover:text-forest-700"
                      >
                        {idea.title}
                      </Link>
                      <OutcomeBadge outcome={outcome} />
                    </div>
                    <p className="text-xs text-muted">
                      {idea.status === 'invested' ? 'We went in' : 'We passed'} ·{' '}
                      {idea.realizedAt}
                      {idea.realizedMultiple != null && (
                        <>
                          {' · '}
                          <span className="font-semibold text-ink">
                            {idea.realizedMultiple.toFixed(2)}×
                          </span>
                        </>
                      )}
                    </p>
                    {idea.realizedNote && (
                      <p className="mt-1 text-xs italic text-muted">“{idea.realizedNote}”</p>
                    )}
                  </div>
                </div>
                <ul className="space-y-2 border-t border-line bg-canvas/30 p-4">
                  {slate.length === 0 ? (
                    <li className="rounded-xl border border-dashed border-line bg-white p-3 text-center text-xs text-muted">
                      Nobody rated this one — a silent reveal.
                    </li>
                  ) : (
                    slate.map((r) => (
                      <RatingRow key={r.partner} rating={r} outcome={outcome} />
                    ))
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
