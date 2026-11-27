"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Category, Feed as FeedData, Story } from "@/lib/types";
import { SOURCE_NAMES } from "@/lib/sources";

interface Prefs {
  categories: Category[];
  tickers: string;
  disabledSources: string[];
  minImportance: number;
  onlyWatchlist: boolean;
}

const ALL_CATEGORIES: Category[] = ["markets", "economy", "companies", "policy", "crypto", "world", "other"];
const DEFAULT_PREFS: Prefs = {
  categories: ["markets", "economy", "companies", "policy", "crypto", "world"],
  tickers: "",
  disabledSources: [],
  minImportance: 4,
  onlyWatchlist: false,
};

const PREFS_KEY = "consensustape.prefs";
const FEED_KEY = "consensustape.feed";

function ago(ts: number): string {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

function parseTickers(s: string): string[] {
  return s
    .split(/[\s,]+/)
    .map((t) => t.replace(/^\$/, "").toUpperCase())
    .filter(Boolean);
}

function matchesWatch(story: Story, tickers: string[]): boolean {
  if (!tickers.length) return false;
  const text = `${story.headline} ${story.summary} ${story.sources.map((s) => s.title).join(" ")}`.toUpperCase();
  return tickers.some((t) => story.tickers.includes(t) || new RegExp(`(^|[^A-Z])\\$?${t}([^A-Z]|$)`).test(text));
}

function BiasMeter({ story }: { story: Story }) {
  const b = story.bias;
  const total = Math.max(1, b.outlets);
  return (
    <div className="bias" title={`${b.outlets} outlets: ${b.left} left-leaning, ${b.center} center/neutral, ${b.right} right-leaning`}>
      <div className="bar">
        <span className="seg left" style={{ width: `${(b.left / total) * 100}%` }} />
        <span className="seg center" style={{ width: `${(b.center / total) * 100}%` }} />
        <span className="seg right" style={{ width: `${(b.right / total) * 100}%` }} />
      </div>
      <span className={`label ${b.label === "Balanced" || b.label === "Official source" ? "good" : "warn"}`}>
        {b.label} · {b.outlets} {b.outlets === 1 ? "outlet" : "outlets"}
      </span>
    </div>
  );
}

function StoryCard({ story, watch }: { story: Story; watch: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`card ${story.breaking ? "breaking" : ""}`}>
      <div className="meta">
        <span className={`cat cat-${story.category}`}>{story.category}</span>
        {story.breaking && <span className="pill red">Breaking</span>}
        {watch && <span className="pill gold">Watchlist</span>}
        {story.tickers.map((t) => (
          <span key={t} className="pill">
            ${t}
          </span>
        ))}
        <span className="time">{ago(story.updated)}</span>
      </div>
      <h2>{story.headline}</h2>
      <p className="summary">{story.summary}</p>
      <BiasMeter story={story} />
      <button className="more" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "Hide details" : "Details & sources"}
      </button>
      {open && (
        <div className="detail">
          {story.keyFacts.length > 0 && (
            <>
              <h3>What sources agree on</h3>
              <ul>
                {story.keyFacts.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </>
          )}
          {story.disagreements.length > 0 && (
            <>
              <h3>Where outlets differ</h3>
              <ul>
                {story.disagreements.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </>
          )}
          <h3>Sources</h3>
          <ul className="sources">
            {story.sources.map((s) => (
              <li key={s.id + s.link}>
                <span className={`dot lean${s.lean}`} />
                <a href={s.link} target="_blank" rel="noopener noreferrer">
                  <strong>{s.name}</strong>: {s.title}
                </a>
              </li>
            ))}
          </ul>
          {!story.aiSynthesized && (
            <p className="note">Basic summary (no AI synthesis). Set OPENAI_API_KEY for neutral consensus rewriting.</p>
          )}
        </div>
      )}
    </article>
  );
}

export function Feed() {
  const [feed, setFeed] = useState<FeedData | null>(null);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    try {
      const p = localStorage.getItem(PREFS_KEY);
      if (p) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(p) });
      const f = localStorage.getItem(FEED_KEY);
      if (f) setFeed(JSON.parse(f));
    } catch {}
  }, []);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/news${force ? "?refresh=1" : ""}`, { cache: "no-store" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);
      const data: FeedData = await res.json();
      setFeed(data);
      localStorage.setItem(FEED_KEY, JSON.stringify(data));
    } catch (e) {
      setError(navigator.onLine ? (e as Error).message : "Offline - showing last saved news.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => load(), 5 * 60000);
    return () => clearInterval(t);
  }, [load]);

  const updatePrefs = (p: Prefs) => {
    setPrefs(p);
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  };

  const tickers = useMemo(() => parseTickers(prefs.tickers), [prefs.tickers]);

  const stories = useMemo(() => {
    if (!feed) return [];
    return feed.stories
      .map((s) => {
        const sources = s.sources.filter((x) => !prefs.disabledSources.includes(x.name));
        return { ...s, sources };
      })
      .filter((s) => s.sources.length > 0)
      .map((s) => ({ s, watch: matchesWatch(s, tickers) }))
      .filter(({ s, watch }) => {
        if (prefs.onlyWatchlist) return watch;
        if (watch) return true;
        return prefs.categories.includes(s.category) && s.importance >= prefs.minImportance;
      })
      .sort((a, b) => Number(b.s.breaking) - Number(a.s.breaking) || Number(b.watch) - Number(a.watch) || b.s.importance - a.s.importance);
  }, [feed, prefs, tickers]);

  const breaking = stories.filter(({ s }) => s.breaking);

  return (
    <main>
      <header>
        <div>
          <h1>
            Consensus<span>Tape</span>
          </h1>
          <p className="tag">Unbiased, consensus-based financial &amp; breaking news</p>
        </div>
        <div className="actions">
          <button onClick={() => load(true)} disabled={loading} aria-label="Refresh">
            {loading ? "…" : "↻"}
          </button>
          <button onClick={() => setShowSettings(true)} aria-label="Settings">
            ⚙
          </button>
        </div>
      </header>

      {breaking.length > 0 && (
        <div className="banner" role="alert">
          <strong>BREAKING</strong> {breaking[0].s.headline}
          {breaking.length > 1 && <em> (+{breaking.length - 1} more)</em>}
        </div>
      )}

      {error && <div className="error">{error}</div>}
      {feed && (
        <p className="status">
          Updated {ago(feed.generatedAt)} · {feed.stats.feedsOk} feeds · {feed.stats.articles} articles → {stories.length} stories
          {feed.mode === "heuristic" ? " · basic mode (no OpenAI key)" : ""}
        </p>
      )}
      {!feed && loading && <p className="status">Scanning sources and building consensus stories… this can take up to a minute the first time.</p>}

      <section className="list">
        {stories.map(({ s, watch }) => (
          <StoryCard key={s.id} story={s} watch={watch} />
        ))}
        {feed && !stories.length && <p className="status">No stories match your filters.</p>}
      </section>

      {showSettings && (
        <div className="overlay" onClick={() => setShowSettings(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Your preferences</h2>
            <h3>Topics</h3>
            <div className="chips">
              {ALL_CATEGORIES.map((c) => (
                <label key={c} className={prefs.categories.includes(c) ? "on" : ""}>
                  <input
                    type="checkbox"
                    checked={prefs.categories.includes(c)}
                    onChange={() =>
                      updatePrefs({
                        ...prefs,
                        categories: prefs.categories.includes(c) ? prefs.categories.filter((x) => x !== c) : [...prefs.categories, c],
                      })
                    }
                  />
                  {c}
                </label>
              ))}
            </div>
            <h3>Watchlist tickers</h3>
            <input
              className="text"
              placeholder="AAPL, NVDA, BTC"
              value={prefs.tickers}
              onChange={(e) => updatePrefs({ ...prefs, tickers: e.target.value })}
            />
            <label className="row">
              <input type="checkbox" checked={prefs.onlyWatchlist} onChange={(e) => updatePrefs({ ...prefs, onlyWatchlist: e.target.checked })} />
              Show only watchlist stories
            </label>
            <h3>Minimum importance: {prefs.minImportance}/10</h3>
            <input type="range" min={0} max={9} value={prefs.minImportance} onChange={(e) => updatePrefs({ ...prefs, minImportance: Number(e.target.value) })} />
            <h3>Sources</h3>
            <div className="chips">
              {SOURCE_NAMES.map((n) => {
                const on = !prefs.disabledSources.includes(n);
                return (
                  <label key={n} className={on ? "on" : ""}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        updatePrefs({ ...prefs, disabledSources: on ? [...prefs.disabledSources, n] : prefs.disabledSources.filter((x) => x !== n) })
                      }
                    />
                    {n}
                  </label>
                );
              })}
            </div>
            <p className="note">Tip: disabling sources from one side of the spectrum will make the bias indicator show one-sided coverage.</p>
            <button className="primary" onClick={() => setShowSettings(false)}>
              Done
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
