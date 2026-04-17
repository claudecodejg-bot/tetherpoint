// Finnhub free-tier helpers. Key is VITE_FINNHUB_KEY; treat as public.
import type { NewsArticle, Quote } from '../types';

const BASE = 'https://finnhub.io/api/v1';
const KEY = import.meta.env.VITE_FINNHUB_KEY ?? '';

function hasKey(): boolean {
  return Boolean(KEY && KEY.length > 4);
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Finnhub ${res.status}`);
  return (await res.json()) as T;
}

interface FinnhubQuote {
  c: number; // current
  d: number; // change
  dp: number; // percent change
  h: number; // high
  l: number; // low
  pc: number; // prev close
}

export async function getQuote(ticker: string): Promise<Quote | null> {
  if (!hasKey()) return null;
  try {
    const q = await getJson<FinnhubQuote>(
      `${BASE}/quote?symbol=${encodeURIComponent(ticker)}&token=${KEY}`,
    );
    if (!q || typeof q.c !== 'number' || q.c === 0) return null;
    return {
      ticker,
      current: q.c,
      change: q.d,
      percentChange: q.dp,
      dayHigh: q.h,
      dayLow: q.l,
      previousClose: q.pc,
    };
  } catch {
    return null;
  }
}

export async function getQuotes(tickers: string[]): Promise<Record<string, Quote | null>> {
  const entries = await Promise.all(tickers.map(async (t) => [t, await getQuote(t)] as const));
  return Object.fromEntries(entries);
}

interface FinnhubCandle {
  c: number[];
  t: number[];
  s: string;
}

export async function getSparkline(ticker: string, days = 30): Promise<{ t: number; v: number }[] | null> {
  if (!hasKey()) return null;
  const to = Math.floor(Date.now() / 1000);
  const from = to - days * 24 * 60 * 60;
  try {
    const r = await getJson<FinnhubCandle>(
      `${BASE}/stock/candle?symbol=${encodeURIComponent(ticker)}&resolution=D&from=${from}&to=${to}&token=${KEY}`,
    );
    if (r.s !== 'ok' || !r.c?.length) return null;
    return r.c.map((v, i) => ({ t: r.t[i] * 1000, v }));
  } catch {
    return null;
  }
}

interface FinnhubNews {
  id: number;
  headline: string;
  image: string;
  source: string;
  summary: string;
  url: string;
  datetime: number;
}

export async function getCompanyNews(ticker: string): Promise<NewsArticle[]> {
  if (!hasKey()) return [];
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 14);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  try {
    const r = await getJson<FinnhubNews[]>(
      `${BASE}/company-news?symbol=${encodeURIComponent(ticker)}&from=${fmt(from)}&to=${fmt(to)}&token=${KEY}`,
    );
    return (r ?? []).slice(0, 12).map((n) => ({
      id: `fh-${n.id}`,
      title: n.headline,
      url: n.url,
      source: n.source,
      publishedAt: new Date(n.datetime * 1000).toISOString(),
      summary: n.summary,
      image: n.image || undefined,
      ticker,
    }));
  } catch {
    return [];
  }
}
