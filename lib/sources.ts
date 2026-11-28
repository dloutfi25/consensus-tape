import type { Source } from "./types";

const gnews = (site: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${site} when:1d`)}&hl=en-US&gl=US&ceid=US:en`;

// Only outlets whose news reporting is rated Center with high factual
// reporting, plus primary sources (central banks, regulators). Ratings follow
// AllSides-style "Center" news ratings and are approximate: verify at
// https://www.allsides.com/media-bias/ratings and edit this list to taste.
// Outlets with a clear lean (e.g. Guardian, Fox Business) are intentionally excluded.
const c = { rating: "Center", factual: "High" } as const;

export const SOURCES: Source[] = [
  { id: "reuters", name: "Reuters", url: gnews("reuters.com"), kind: "wire", stripSuffix: true, ...c },
  { id: "ap", name: "Associated Press", url: gnews("apnews.com"), kind: "wire", stripSuffix: true, ...c },
  { id: "bloomberg", name: "Bloomberg", url: gnews("bloomberg.com"), kind: "business", finance: true, stripSuffix: true, ...c },
  { id: "ft", name: "Financial Times", url: gnews("ft.com"), kind: "business", finance: true, stripSuffix: true, ...c },
  { id: "wsj-markets", name: "Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/RSSMarketsMain", kind: "business", finance: true, ...c },
  { id: "wsj-world", name: "Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/RSSWorldNews", kind: "business", ...c },
  { id: "cnbc", name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664", kind: "business", finance: true, ...c },
  { id: "cnbc-top", name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114", kind: "business", ...c },
  { id: "marketwatch", name: "MarketWatch", url: "https://feeds.marketwatch.com/marketwatch/topstories/", kind: "business", finance: true, ...c },
  { id: "bbc-business", name: "BBC News", url: "https://feeds.bbci.co.uk/news/business/rss.xml", kind: "general", finance: true, ...c },
  { id: "bbc-world", name: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml", kind: "general", ...c },
  { id: "fed", name: "Federal Reserve", url: "https://www.federalreserve.gov/feeds/press_all.xml", kind: "official", finance: true, ...c },
  { id: "ecb", name: "European Central Bank", url: "https://www.ecb.europa.eu/rss/press.xml", kind: "official", finance: true, ...c },
  { id: "sec", name: "SEC", url: "https://www.sec.gov/news/pressreleases.rss", kind: "official", finance: true, ...c },
];

export const SOURCE_NAMES = Array.from(new Set(SOURCES.map((s) => s.name)));
