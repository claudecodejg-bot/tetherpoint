// Google News RSS search via a public CORS proxy. Best-effort; swallow errors.
import type { NewsArticle } from '../types';

const PROXY = 'https://api.allorigins.win/raw?url=';

function feedUrl(q: string): string {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
  return PROXY + encodeURIComponent(url);
}

function text(el: Element | null): string {
  return el?.textContent?.trim() ?? '';
}

export async function searchNews(companyName: string): Promise<NewsArticle[]> {
  try {
    const res = await fetch(feedUrl(companyName));
    if (!res.ok) return [];
    const xml = await res.text();
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const items = Array.from(doc.querySelectorAll('item')).slice(0, 10);
    return items.map((it, i) => {
      const title = text(it.querySelector('title'));
      const link = text(it.querySelector('link'));
      const pub = text(it.querySelector('pubDate'));
      const sourceEl = it.querySelector('source');
      const source = sourceEl?.textContent?.trim() ?? 'Google News';
      return {
        id: `gn-${companyName}-${i}-${link}`,
        title,
        url: link,
        source,
        publishedAt: pub ? new Date(pub).toISOString() : new Date().toISOString(),
      } satisfies NewsArticle;
    });
  } catch {
    return [];
  }
}

export function dedupeByUrl(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  const out: NewsArticle[] = [];
  for (const a of articles) {
    const key = a.url.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
