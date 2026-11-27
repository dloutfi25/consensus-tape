import OpenAI from "openai";
import type { Article } from "./types";

const STOP = new Set(
  "a an the and or but of to in on at for from by with as is are was were be been it its this that these those after before over under into amid new says say said will would could may might more than not no up down out off us u s as about against between per via year week day today".split(" ")
);

function tokens(a: Article): Map<string, number> {
  const m = new Map<string, number>();
  const text = `${a.title} ${a.title} ${a.snippet}`.toLowerCase().replace(/[^a-z0-9$%. ]/g, " ");
  for (let w of text.split(/\s+/)) {
    w = w.replace(/^\.+|\.+$/g, "");
    if (w.length < 3 || STOP.has(w)) continue;
    if (w.length > 4 && w.endsWith("s")) w = w.slice(0, -1);
    m.set(w, (m.get(w) ?? 0) + 1);
  }
  return m;
}

function cosSparse(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0,
    na = 0,
    nb = 0;
  for (const v of a.values()) na += v * v;
  for (const v of b.values()) nb += v * v;
  for (const [k, v] of a) {
    const w = b.get(k);
    if (w) dot += v * w;
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

function cosDense(a: number[], b: number[]): number {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / Math.sqrt(na * nb || 1);
}

async function embed(client: OpenAI, articles: Article[]): Promise<number[][]> {
  const inputs = articles.map((a) => `${a.title}. ${a.snippet}`.slice(0, 500));
  const out: number[][] = [];
  for (let i = 0; i < inputs.length; i += 256) {
    const res = await client.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
      input: inputs.slice(i, i + 256),
    });
    out.push(...res.data.map((d) => d.embedding));
  }
  return out;
}

// Groups articles about the same event. Uses embeddings when a client is
// supplied (falls back to token overlap on any failure).
export async function cluster(articles: Article[], client: OpenAI | null): Promise<Article[][]> {
  let sim: (i: number, j: number) => number;
  let threshold: number;
  let usedEmbeddings = false;

  if (client) {
    try {
      const vecs = await embed(client, articles);
      sim = (i, j) => cosDense(vecs[i], vecs[j]);
      threshold = 0.62;
      usedEmbeddings = true;
    } catch (e) {
      console.warn("embedding failed, falling back to token clustering:", (e as Error).message);
    }
  }
  if (!usedEmbeddings) {
    const toks = articles.map(tokens);
    sim = (i, j) => cosSparse(toks[i], toks[j]);
    threshold = 0.42;
  }

  const groups: number[][] = [];
  const order = articles.map((_, i) => i).sort((a, b) => articles[b].published - articles[a].published);
  for (const i of order) {
    let best = -1;
    let bestScore = 0;
    groups.forEach((g, gi) => {
      const avg = g.reduce((s, j) => s + sim!(i, j), 0) / g.length;
      const max = Math.max(...g.map((j) => sim!(i, j)));
      const score = 0.5 * avg + 0.5 * max;
      if (max >= threshold! && score > bestScore) {
        best = gi;
        bestScore = score;
      }
    });
    if (best >= 0) groups[best].push(i);
    else groups.push([i]);
  }
  return groups.map((g) => g.map((i) => articles[i]));
}
