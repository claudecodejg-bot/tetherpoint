export interface Valuation {
  quarter: string;
  value: number;
}

export interface Holding {
  slug: string;
  name: string;
  domain: string;
  sector: string;
  stage: string;
  entryDate: string;
  invested: number;
  proxyTickers: string[];
  thesis: string;
  risks?: string[];
  valuations: Valuation[];
}

export interface Portfolio {
  asOfQuarter: string;
  cashReserve: number;
  holdings: Holding[];
}

export type IdeaStatus = 'open' | 'invested' | 'passed';

export interface Idea {
  slug: string;
  title: string;
  pitcher: string;
  date: string;
  sector: string;
  stage: string;
  targetSize: number;
  domain?: string;
  thesis: string;
  risks?: string[];
  highlights?: string[];
  status: IdeaStatus;
  realizedAt?: string;
  realizedMultiple?: number;
  realizedNote?: string;
}

export interface IdeaList {
  ideas: Idea[];
}

export interface Rating {
  ideaSlug: string;
  partner: string;
  conviction: 1 | 2 | 3 | 4 | 5;
  ratedAt: string;
  note?: string;
}

export interface RatingList {
  ratings: Rating[];
}

export interface Member {
  name: string;
  role: string;
  focus: string;
  initials: string;
  color: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  summary?: string;
  image?: string;
  holdingSlug?: string;
  ticker?: string;
}

export interface Quote {
  ticker: string;
  current: number;
  change: number;
  percentChange: number;
  dayHigh: number;
  dayLow: number;
  previousClose: number;
}
