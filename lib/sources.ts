import type { Source } from "./types";

const gnews = (site: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${site} when:1d`)}&hl=en-US&gl=US&ceid=US:en`;

// Lean: -2 left, -1 center-left, 0 center/neutral, 1 center-right, 2 right.
// Ratings are approximate, based on public media-bias ratings, and only used
// to measure the spread of perspectives behind each story.
export const SOURCES: Source[] = [
  { id: "reuters", name: "Reuters", url: gnews("reuters.com"), lean: 0, kind: "wire", stripSuffix: true },
  { id: "ap", name: "Associated Press", url: gnews("apnews.com"), lean: 0, kind: "wire", stripSuffix: true },
  { id: "bloomberg", name: "Bloomberg", url: gnews("bloomberg.com"), lean: 0, kind: "business", finance: true, stripSuffix: true },
  { id: "ft", name: "Financial Times", url: gnews("ft.com"), lean: 0, kind: "business", finance: true, stripSuffix: true },
  { id: "wsj-markets", name: "Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/RSSMarketsMain", lean: 1, kind: "business", finance: true },
  { id: "wsj-world", name: "Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/RSSWorldNews", lean: 1, kind: "business" },
  { id: "cnbc", name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664", lean: 0, kind: "business", finance: true },
  { id: "cnbc-top", name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114", lean: 0, kind: "business" },
  { id: "marketwatch", name: "MarketWatch", url: "https://feeds.marketwatch.com/marketwatch/topstories/", lean: 0, kind: "business", finance: true },
  { id: "bbc-business", name: "BBC News", url: "https://feeds.bbci.co.uk/news/business/rss.xml", lean: 0, kind: "general", finance: true },
  { id: "bbc-world", name: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml", lean: 0, kind: "general" },
  { id: "guardian-business", name: "The Guardian", url: "https://www.theguardian.com/business/rss", lean: -1, kind: "general", finance: true },
  { id: "guardian-world", name: "The Guardian", url: "https://www.theguardian.com/world/rss", lean: -1, kind: "general" },
  { id: "npr-business", name: "NPR", url: "https://feeds.npr.org/1006/rss.xml", lean: -1, kind: "general", finance: true },
  { id: "npr-news", name: "NPR", url: "https://feeds.npr.org/1001/rss.xml", lean: -1, kind: "general" },
  { id: "aljazeera", name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", lean: -1, kind: "general" },
  { id: "foxbusiness", name: "Fox Business", url: "https://moxie.foxbusiness.com/google-publisher/latest.xml", lean: 2, kind: "business", finance: true },
  { id: "nypost-business", name: "New York Post", url: "https://nypost.com/business/feed/", lean: 2, kind: "business", finance: true },
  { id: "fed", name: "Federal Reserve", url: "https://www.federalreserve.gov/feeds/press_all.xml", lean: 0, kind: "official", finance: true },
  { id: "ecb", name: "European Central Bank", url: "https://www.ecb.europa.eu/rss/press.xml", lean: 0, kind: "official", finance: true },
  { id: "sec", name: "SEC", url: "https://www.sec.gov/news/pressreleases.rss", lean: 0, kind: "official", finance: true },
];

export const SOURCE_NAMES = Array.from(new Set(SOURCES.map((s) => s.name)));
