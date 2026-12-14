// Vercel serverless function: forwards read-only queries to the Onyx RPC.
// The target host is fixed and only abci_query for a few read paths is allowed,
// so this cannot be used to reach other hosts or to send transactions.
const TARGET = process.env.GNO_RPC_URL || "https://rpc.onyx.testnets.gno.land";
const ALLOWED_PATHS = new Set(["vm/qeval", "vm/qrender", "vm/qfile", "vm/qdoc", "vm/qfuncs"]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }
  const body = typeof req.body === "string" ? safeParse(req.body) : req.body;
  if (!body || body.method !== "abci_query" || !body.params || !ALLOWED_PATHS.has(body.params.path)) {
    res.status(400).json({ error: "only read queries are allowed" });
    return;
  }
  try {
    const upstream = await fetch(TARGET, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: body.id ?? 1,
        method: "abci_query",
        params: { path: body.params.path, data: String(body.params.data ?? "") },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const text = await upstream.text();
    res.setHeader("cache-control", "public, s-maxage=3, stale-while-revalidate=10");
    res.status(upstream.status).setHeader("content-type", "application/json").send(text);
  } catch (e) {
    res.status(502).json({ error: "upstream unreachable" });
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
