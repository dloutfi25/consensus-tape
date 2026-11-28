# ConsensusTape

**Neutral-source financial and breaking news, curated not rewritten.** ConsensusTape pulls reporting only from outlets whose news coverage is rated Center with high factual accuracy, plus primary sources (Federal Reserve, ECB, SEC). It groups coverage of the same event, filters out clickbait and low-value items, and shows each story with the publisher's own headline, a short verbatim excerpt, and a link to read it at the source. Installable on your phone as a PWA.

## How it works

1. **Sources** – Reuters, AP, BBC, Bloomberg, FT (via Google News site feeds), WSJ news, CNBC, MarketWatch, and primary sources: Federal Reserve, ECB, SEC (`lib/sources.ts`). Outlets with a clear lean are intentionally excluded. Ratings follow AllSides-style "Center" news ratings; they are approximate, so verify at https://www.allsides.com/media-bias/ratings and edit the list to taste.
2. **Filter** – clickbait, advice-column, entertainment, sports and promo patterns are dropped up front.
3. **Cluster** – articles about the same event are grouped (OpenAI embeddings; token-overlap fallback without a key).
4. **Rank** – OpenAI (if a key is set) only classifies each cluster: importance 0-10, category, breaking flag, tickers, slop flag. It writes no news text. Without a key, rules based on outlet count, finance relevance, official/wire sourcing and recency are used.
5. **Show, don't write** – each story displays the original headline from the most authoritative outlet (primary source > wire > business > general), a verbatim excerpt attributed to its outlet (when the feed provides one), a corroboration label (Primary source / Corroborated / Single source), and a "Compare sources" list with every outlet's own headline and link.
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

Serve the app over HTTPS (e.g. deploy to Vercel with `OPENAI_API_KEY` set, or tunnel with Cloudflare/ngrok), open it on your phone, then **Add to Home Screen** (iOS Safari: Share â†’ Add to Home Screen; Android Chrome: menu â†’ Install app). The last feed is cached for offline reading.

## Preferences

The âš™ panel stores, locally on-device: topics, watchlist tickers (matching stories are pinned), minimum importance, and which outlets to include.

## Notes

- No API key handy? `node scripts/mock-openai.mjs` starts an OpenAI-compatible mock on :4010; run the app with `OPENAI_API_KEY=test OPENAI_BASE_URL=http://localhost:4010/v1` to exercise the AI code path (ranking only).
- Source ratings are approximate; adjust the list in `lib/sources.ts`. Google News feeds (Reuters, AP, Bloomberg, FT) provide headlines but no excerpts.
- Headlines and excerpts are the publishers' own; AI only groups and ranks. Not financial advice.
- Use of each feed is subject to its publisher's terms; only headlines/snippets and links are used.
