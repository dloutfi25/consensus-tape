# ConsensusTape

**Unbiased, consensus-based financial and breaking news.** ConsensusTape scans reputable outlets across the editorial spectrum, groups coverage of the same event, filters out clickbait and low-value items, and writes one neutral, concise story per event, citing every source and noting where outlets disagree. Installable on your phone as a PWA.

## How it works

1. **Ingest** – RSS from Reuters, AP, Bloomberg, FT (via Google News site feeds), WSJ, CNBC, MarketWatch, BBC, The Guardian, NPR, Al Jazeera, Fox Business, NY Post, plus primary sources: Federal Reserve, ECB, SEC (`lib/sources.ts`). Each source carries an approximate political lean used only for balance measurement.
2. **Filter** – clickbait/entertainment/sports/promo patterns are dropped up front.
3. **Cluster** – articles about the same event are grouped (OpenAI embeddings; token-overlap fallback without a key).
4. **Score** – outlet count, finance relevance, official/wire sourcing, and recency decide what survives; weak items are dropped.
5. **Synthesize** – OpenAI writes a neutral headline, consensus summary, key facts, and disagreements, scores importance, flags breaking news and slop.
6. **Bias indicator** – every story shows left / center / right outlet mix and a label (Balanced, Leans left-covered, Single perspective, Official source).

Works without an API key in a basic heuristic mode (no rewriting); add a key for the full experience.

## Run it

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # then set OPENAI_API_KEY
npm run dev                  # http://localhost:3000
```

Production (needed for the service worker / install prompt):

```bash
npm run build
npm start
```

Config (`.env.local`, never committed): `OPENAI_API_KEY`, optional `OPENAI_MODEL` (default `gpt-4o-mini`), `OPENAI_EMBEDDING_MODEL`, `CACHE_TTL_MINUTES` (default 15). Force a refresh with `GET /api/news?refresh=1`.

## Install on your phone

Serve the app over HTTPS (e.g. deploy to Vercel with `OPENAI_API_KEY` set, or tunnel with Cloudflare/ngrok), open it on your phone, then **Add to Home Screen** (iOS Safari: Share → Add to Home Screen; Android Chrome: menu → Install app). The last feed is cached for offline reading.

## Preferences

The ⚙ panel stores, locally on-device: topics, watchlist tickers (matching stories are pinned), minimum importance, and which outlets to include.

## Notes

- No API key handy? `node scripts/mock-openai.mjs` starts an OpenAI-compatible mock on :4010; run the app with `OPENAI_API_KEY=test OPENAI_BASE_URL=http://localhost:4010/v1` to exercise the AI code path (summaries are placeholders).
- Lean ratings are approximations; adjust them in `lib/sources.ts`. Add or remove feeds there.
- Summaries are AI-generated; always follow the cited links for primary reporting. Not financial advice.
- Use of each feed is subject to its publisher's terms; only headlines/snippets and links are used.
