export type Lean = -2 | -1 | 0 | 1 | 2;
export type SourceKind = "wire" | "official" | "business" | "general";

export interface Source {
  id: string;
  name: string;
  url: string;
  lean: Lean;
  kind: SourceKind;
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
  lean: Lean;
  kind: SourceKind;
  published: number;
  snippet: string;
  finance: boolean;
}

export type Category =
  | "markets"
  | "economy"
  | "companies"
  | "policy"
  | "crypto"
  | "world"
  | "other";

export interface StorySource {
  id: string;
  name: string;
  lean: Lean;
  kind: SourceKind;
  title: string;
  link: string;
  published: number;
}

export interface Bias {
  outlets: number;
  left: number;
  center: number;
  right: number;
  hasOfficial: boolean;
  // -2 (left) .. 2 (right), average lean of covering outlets
  mean: number;
  label: "Balanced" | "Leans left-covered" | "Leans right-covered" | "Single perspective" | "Official source";
}

export interface Story {
  id: string;
  headline: string;
  summary: string;
  keyFacts: string[];
  disagreements: string[];
  category: Category;
  tickers: string[];
  importance: number;
  breaking: boolean;
  updated: number;
  sources: StorySource[];
  bias: Bias;
  aiSynthesized: boolean;
}

export interface Feed {
  generatedAt: number;
  stories: Story[];
  stats: { feedsOk: number; feedsFailed: number; articles: number; clusters: number; dropped: number };
  mode: "ai" | "heuristic";
}
