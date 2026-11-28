import Parser from "rss-parser";
import { createHash } from "node:crypto";
import { SOURCES } from "./sources";
import type { Article, Source } from "./types";

const parser = new Parser({
  timeout: 12000,
  headers: { "User-Agent": "ConsensusTape/1.0 (+personal news reader)" },
});

const MAX_AGE_MS = 36 * 3600 * 1000;
const PER_FEED = 25;

// Low-value / clickbait / non-news patterns
const SLOP =
  /\b(you won'?t believe|shocking|this one trick|here'?s why|what to know|horoscope|celebrity|kardashian|taylor swift|royal family|recipe|best deals?|coupon|giveaway|sponsored|advertis|quiz|watch:|photos?:|opinion:|podcast|newsletter|how to (watch|stream)|prime day|black friday deals?|lottery|powerball|mega millions|wordle|crossword|nfl|nba|mlb|nhl|premier league|fantasy|should i|i'?m in my \d+|my (wife|husband|mother|father|son|daughter|boyfriend|girlfriend)|moneyist|ask (a|the) (financial )?advisor|buying a new (car|home))\b/i;

const FINANCE =
  /\b(stocks?|shares?|markets?|dow|nasdaq|s&p|index|bond|yield|treasur(y|ies)|fed(eral reserve)?|ecb|boe|central bank|rates?|inflation|cpi|gdp|jobs report|payrolls?|unemployment|earnings|revenue|profit|ipo|merger|acquisition|bankruptcy|bank(s|ing)?|crypto|bitcoin|ethereum|oil|opec|crude|gold|dollar|euro|currency|tariffs?|trade|sec |regulat|lawsuit|settlement|recession|economy|economic|debt|deficit|budget|tax|fund|etf|hedge|billion|trillion|merge|layoffs?|guidance|forecast)\b/i;

export function isSlop(title: string): boolean {
  return SLOP.test(title) || /^\s*\d+\s+(things|ways|reasons|best)/i.test(title) || title.length < 20;
}

export function isFinance(text: string): boolean {
  return FINANCE.test(text);
}

function clean(s: string | undefined): string {
  return (s ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#8220;|&#8221;/g, '"')
    .replace(/&#8217;|&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function stripOutletSuffix(title: string): string {
  const i = title.lastIndexOf(" - ");
  return i > 20 ? title.slice(0, i) : title;
}

async function fetchFeed(src: Source): Promise<Article[]> {
  const res = await fetch(src.url, {
    headers: { "User-Agent": "ConsensusTape/1.0 (+personal news reader)" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`${src.id}: HTTP ${res.status}`);
  const feed = await parser.parseString(new TextDecoder("utf-8").decode(await res.arrayBuffer()));
  const now = Date.now();
  const out: Article[] = [];
  for (const item of feed.items.slice(0, PER_FEED)) {
    let title = clean(item.title);
    if (!title || !item.link) continue;
    if (src.stripSuffix) title = stripOutletSuffix(title);
    const published = item.isoDate ? Date.parse(item.isoDate) : now;
    if (!Number.isFinite(published) || now - published > MAX_AGE_MS) continue;
    const snippet = src.stripSuffix ? "" : clean(item.contentSnippet || item.content || item.summary).slice(0, 400);
    out.push({
      id: createHash("sha1").update(item.link).digest("hex").slice(0, 12),
      title,
      link: item.link,
      sourceId: src.id,
      source: src.name,
      lean: src.lean,
      kind: src.kind,
      published,
      snippet,
      finance: !!src.finance || isFinance(title),
    });
  }
  return out;
}

export async function ingest(): Promise<{ articles: Article[]; ok: number; failed: number }> {
  const results = await Promise.allSettled(SOURCES.map(fetchFeed));
  const articles: Article[] = [];
  let ok = 0;
  let failed = 0;
  for (const r of results) {
    if (r.status === "fulfilled") {
      ok++;
      articles.push(...r.value);
    } else failed++;
  }
  // Same outlet + same link/title duplicates across feeds
  const seen = new Set<string>();
  const unique = articles.filter((a) => {
    const k = `${a.source}|${a.title.toLowerCase()}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return { articles: unique, ok, failed };
}
