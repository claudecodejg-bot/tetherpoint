import type { Idea, IdeaList, Rating, RatingList } from '../types';

export type Outcome = 'hit' | 'dud' | 'goodpass' | 'fomo' | 'pending';

// Resolution thresholds. A multiple > 1.5x on an invested deal is a "hit";
// < 0.75x is a "dud". For passed deals, > 2x later is a FOMO miss.
export function outcomeFor(idea: Idea): Outcome {
  if (idea.status === 'open') return 'pending';
  const m = idea.realizedMultiple ?? 1;
  if (idea.status === 'invested') {
    if (m >= 1.5) return 'hit';
    if (m <= 0.75) return 'dud';
    return 'pending';
  }
  // passed
  if (m >= 2) return 'fomo';
  return 'goodpass';
}

export interface PartnerScore {
  partner: string;
  total: number;
  hits: number;
  duds: number;
  goodPasses: number;
  fomoMisses: number;
  ratedCount: number;
  averageConviction: number;
  bestCallIdeaSlug?: string;
  bestCallPoints: number;
  worstCallIdeaSlug?: string;
  worstCallPoints: number;
}

export interface OutcomeBadge {
  label: string;
  tone: 'hit' | 'dud' | 'goodpass' | 'fomo' | 'pending';
  icon: string;
  description: string;
}

export const OUTCOME_META: Record<Outcome, OutcomeBadge> = {
  hit: { label: 'Hit', tone: 'hit', icon: '🎯', description: 'We went in and it worked.' },
  dud: { label: 'Dud', tone: 'dud', icon: '🧊', description: 'We went in and it didn\'t.' },
  goodpass: { label: 'Good Pass', tone: 'goodpass', icon: '🛡️', description: 'We passed and the story confirmed it.' },
  fomo: { label: 'FOMO', tone: 'fomo', icon: '🔥', description: 'We passed — and they ran without us.' },
  pending: { label: 'Open', tone: 'pending', icon: '⏳', description: 'Still in play.' },
};

// Symmetric scoring. Rating 5 on a hit = +2. Rating 1 on a hit = -2.
// Rating 1 on a dud = +2. Rating 5 on a dud = -2.
// Same scale for goodpass (rating 1 = +2) and fomo (rating 5 = +2).
// Pending ideas contribute 0.
export function pointsFor(rating: Rating, outcome: Outcome): number {
  if (outcome === 'pending') return 0;
  const shouldBeHigh = outcome === 'hit' || outcome === 'fomo';
  const target = shouldBeHigh ? 5 : 1;
  // distance from target, 0..4. Convert to +2..-2.
  const distance = Math.abs(rating.conviction - target);
  return 2 - distance;
}

export function buildLeaderboard(
  ideas: IdeaList,
  ratings: RatingList,
  partners: string[],
): PartnerScore[] {
  const bySlug = new Map(ideas.ideas.map((i) => [i.slug, i]));
  const rows: PartnerScore[] = partners.map((p) => ({
    partner: p,
    total: 0,
    hits: 0,
    duds: 0,
    goodPasses: 0,
    fomoMisses: 0,
    ratedCount: 0,
    averageConviction: 0,
    bestCallPoints: -Infinity,
    worstCallPoints: Infinity,
  }));
  const rowByName = new Map(rows.map((r) => [r.partner, r]));

  for (const r of ratings.ratings) {
    const idea = bySlug.get(r.ideaSlug);
    if (!idea) continue;
    const row = rowByName.get(r.partner);
    if (!row) continue;
    row.ratedCount += 1;
    row.averageConviction += r.conviction;
    const outcome = outcomeFor(idea);
    const pts = pointsFor(r, outcome);
    row.total += pts;
    if (outcome === 'hit' && r.conviction >= 4) row.hits += 1;
    if (outcome === 'dud' && r.conviction <= 2) row.duds += 1;
    if (outcome === 'goodpass' && r.conviction <= 2) row.goodPasses += 1;
    if (outcome === 'fomo' && r.conviction >= 4) row.fomoMisses += 1;
    if (pts > row.bestCallPoints) {
      row.bestCallPoints = pts;
      row.bestCallIdeaSlug = idea.slug;
    }
    if (pts < row.worstCallPoints) {
      row.worstCallPoints = pts;
      row.worstCallIdeaSlug = idea.slug;
    }
  }

  for (const row of rows) {
    row.averageConviction = row.ratedCount
      ? +(row.averageConviction / row.ratedCount).toFixed(2)
      : 0;
    if (!isFinite(row.bestCallPoints)) row.bestCallPoints = 0;
    if (!isFinite(row.worstCallPoints)) row.worstCallPoints = 0;
  }

  return rows.sort((a, b) => b.total - a.total);
}

export function ratingsForIdea(ratings: RatingList, slug: string): Rating[] {
  return ratings.ratings.filter((r) => r.ideaSlug === slug);
}

// Track in-progress partner ratings in localStorage so partners can play
// without a backend. Export bundles these into a JSON patch for the keeper.
const LOCAL_KEY = 'tetherpoint.arena.localRatings.v1';
const PARTNER_KEY = 'tetherpoint.arena.partner.v1';

export interface LocalRating extends Rating {}

export function loadLocalRatings(): LocalRating[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalRating(r: LocalRating): LocalRating[] {
  const existing = loadLocalRatings().filter(
    (x) => !(x.ideaSlug === r.ideaSlug && x.partner === r.partner),
  );
  const next = [...existing, r];
  localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  return next;
}

export function clearLocalRatings() {
  localStorage.removeItem(LOCAL_KEY);
}

export function loadPartner(): string | null {
  return localStorage.getItem(PARTNER_KEY);
}

export function savePartner(name: string) {
  localStorage.setItem(PARTNER_KEY, name);
}

export function mergeRatings(base: RatingList, local: LocalRating[]): RatingList {
  const merged: Rating[] = [...base.ratings];
  for (const l of local) {
    const idx = merged.findIndex(
      (r) => r.ideaSlug === l.ideaSlug && r.partner === l.partner,
    );
    if (idx >= 0) merged[idx] = l;
    else merged.push(l);
  }
  return { ratings: merged };
}
