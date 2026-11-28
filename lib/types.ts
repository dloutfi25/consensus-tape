export type SourceKind = "wire" | "official" | "business" | "general";

export interface Source {
  id: string;
  name: string;
  url: string;
  kind: SourceKind;
  // Bias rating of the outlet's news reporting (not its opinion pages).
  rating: "Center";
  factual: "High";
  // Feeds that are already finance-specific
  finance?: boolean;
  // Google News RSS feeds append " - Outlet" to titles
  stripSuffix?: boolean;
}

export interface Article {
  id: string;
  title: string;
  link: string;
  sourceId: string;
  source: string;
  kind: SourceKind;
  published: number;
  snippet: string;
  finance: boolean;
}

export type Category = "markets" | "economy" | "companies" | "policy" | "crypto" | "world" | "other";

export interface StorySource {
  id: string;
  name: string;
  kind: SourceKind;
  rating: string;
  title: string;
  link: string;
  published: number;
}

export interface Corroboration {
  outlets: number;
  hasOfficial: boolean;
  hasWire: boolean;
  label: "Primary source" | "Corroborated" | "Single source";
}

// Stories are curated, not written: all text shown is an original headline or
// excerpt from a named outlet. AI only groups, ranks and filters.
export interface Story {
  id: string;
  headline: string;
  headlineSource: string;
  link: string;
  excerpt: string;
  excerptSource: string;
  category: Category;
  tickers: string[];
  importance: number;
  breaking: boolean;
  updated: number;
  sources: StorySource[];
  corroboration: Corroboration;
  aiRanked: boolean;
}

export interface Feed {
  generatedAt: number;
  stories: Story[];
  stats: { feedsOk: number; feedsFailed: number; articles: number; clusters: number; dropped: number };
  mode: "ai" | "heuristic";
}
