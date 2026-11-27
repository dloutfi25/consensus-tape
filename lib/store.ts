import { promises as fs } from "node:fs";
import path from "node:path";
import { buildFeed } from "./pipeline";
import type { Feed } from "./types";

const CACHE_FILE = path.join(process.cwd(), ".cache", "feed.json");
const ttlMs = () => Number(process.env.CACHE_TTL_MINUTES || 15) * 60000;

const g = globalThis as unknown as { __feed?: Feed; __inflight?: Promise<Feed> };

async function load(): Promise<Feed | undefined> {
  if (g.__feed) return g.__feed;
  try {
    g.__feed = JSON.parse(await fs.readFile(CACHE_FILE, "utf8")) as Feed;
  } catch {
    /* no cache yet */
  }
  return g.__feed;
}

function refresh(): Promise<Feed> {
  if (!g.__inflight) {
    g.__inflight = buildFeed()
      .then(async (feed) => {
        g.__feed = feed;
        await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });
        await fs.writeFile(CACHE_FILE, JSON.stringify(feed));
        return feed;
      })
      .finally(() => {
        g.__inflight = undefined;
      });
  }
  return g.__inflight;
}

// Serves the cache; stale cache is returned immediately while a refresh runs.
export async function getFeed(force = false): Promise<Feed> {
  const cached = await load();
  if (force || !cached) return refresh();
  if (Date.now() - cached.generatedAt > ttlMs()) refresh().catch((e) => console.error("refresh failed", e));
  return cached;
}
