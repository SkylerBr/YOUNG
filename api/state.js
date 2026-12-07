// Estado compartilhado da guilda (membros, Pokémons, guild bank) guardado em Redis (Upstash).
// Variáveis lidas: KV_REST_API_URL / KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL / _TOKEN).
// Opcional: GUILD_PASSWORD = senha que todos os membros digitam uma vez no site.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const K_V = "young:v", K_DATA = "young:data";

// grava só se a versão enviada for a atual (compare-and-set atômico no Redis)
const CAS = `local v = tonumber(redis.call('GET', KEYS[1]) or '0')
if tonumber(ARGV[1]) ~= v then return {0, v} end
redis.call('SET', KEYS[2], ARGV[2]); redis.call('SET', KEYS[1], v + 1)
return {1, v + 1}`;

async function redis(args) {
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const valid = (d) => d && Array.isArray(d.members) && Array.isArray(d.pokes) && d.bank &&
  Array.isArray(d.bank.deposits) && Array.isArray(d.bank.withdrawals);

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "not_configured" });
  if (process.env.GUILD_PASSWORD && req.headers["x-guild-key"] !== process.env.GUILD_PASSWORD) return res.status(401).json({ error: "unauthorized" });
  try {
    const cur = Number(await redis(["GET", K_V]) || 0);
    if (req.method === "GET") {
      if (cur > 0 && String((req.query || {}).v) === String(cur)) return res.status(200).json({ v: cur, same: true });
      const raw = cur > 0 ? await redis(["GET", K_DATA]) : null;
      return res.status(200).json({ v: cur, data: raw ? JSON.parse(raw) : null });
    }
    if (req.method === "PUT" || req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body || !valid(body.data)) return res.status(400).json({ error: "bad_data" });
      const text = JSON.stringify(body.data);
      if (text.length > 900000) return res.status(413).json({ error: "too_big" });
      const [ok, v] = await redis(["EVAL", CAS, 2, K_V, K_DATA, String(Number(body.baseV) || 0), text]);
      if (ok === 1) return res.status(200).json({ ok: true, v });
      const raw = await redis(["GET", K_DATA]);
      return res.status(409).json({ v, data: raw ? JSON.parse(raw) : null });
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "method" });
  } catch (e) {
    return res.status(500).json({ error: "server", detail: String(e.message || e) });
  }
};
