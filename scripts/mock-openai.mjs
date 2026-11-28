// Minimal OpenAI-compatible mock for exercising the AI pipeline without a key.
// Usage: node scripts/mock-openai.mjs   (port 4010)
// Then: OPENAI_API_KEY=test OPENAI_BASE_URL=http://localhost:4010/v1 npm start
import http from "node:http";

const DIM = 256;
function vec(text) {
  const v = new Array(DIM).fill(0);
  for (const w of text.toLowerCase().match(/[a-z0-9$%]{3,}/g) ?? []) {
    let h = 0;
    for (const c of w) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    v[h % DIM] += 1;
  }
  return v;
}

function triage(user) {
  const blocks = user.split(/\n\n(?=#\d+\n)/);
  return {
    stories: blocks.map((blk, i) => ({
      id: i,
      importance: /bank|fed|stock|market|rate|oil|tariff/i.test(blk) ? 8 : 5,
      category: "markets",
      breaking: false,
      tickers: [],
      slop: /should i|horoscope/i.test(blk),
    })),
  };
}

http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      const j = body ? JSON.parse(body) : {};
      res.setHeader("content-type", "application/json");
      if (req.url.endsWith("/embeddings")) {
        const inputs = Array.isArray(j.input) ? j.input : [j.input];
        res.end(JSON.stringify({ object: "list", model: j.model, data: inputs.map((t, index) => ({ object: "embedding", index, embedding: vec(t) })), usage: { prompt_tokens: 0, total_tokens: 0 } }));
      } else if (req.url.endsWith("/chat/completions")) {
        const user = j.messages.at(-1).content;
        res.end(JSON.stringify({ id: "mock", object: "chat.completion", created: 0, model: j.model, choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(triage(user)) } }] }));
      } else {
        res.statusCode = 404;
        res.end("{}");
      }
    });
  })
  .listen(4010, () => console.log("mock openai on :4010"));
