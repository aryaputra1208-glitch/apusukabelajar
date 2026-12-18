/* LMS Mockup — penyimpanan sederhana (pengganti Firebase).
   Data dokumen  → Cloudflare D1 (binding: DB)
   File upload   → Cloudflare KV (binding: FILES)
   Endpoint:
     GET    /c                 → daftar koleksi + jumlah dokumen
     GET    /c/:koleksi        → semua dokumen dalam koleksi { docs: { id: data } }
     POST   /w                 → tulis banyak sekaligus { ops: [{ t:'set'|'del', col, id, data }] }
     PUT    /f/:path           → simpan file (body = isi file)
     GET    /f/:path           → ambil file
     POST   /ai/claude         → teruskan ke Claude API (secret ANTHROPIC_API_KEY; model dari CLAUDE_MODEL atau default)
   Catatan: tanpa login/keamanan — khusus mockup. */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
let tableReady = false;

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    try {
      // ---- AI (Talent Search di TMS) ----
      if (parts[0] === 'ai' && parts[1] === 'claude' && req.method === 'POST') {
        if (!env.ANTHROPIC_API_KEY) return json({ error: 'Secret ANTHROPIC_API_KEY belum dipasang di Worker (Settings → Variables and Secrets).' }, 500);
        const b = await req.json();
        const body = { model: env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: Math.min(Number(b.max_tokens) || 1500, 4000), system: b.system, messages: b.messages,
          ...(b.tools ? { tools: b.tools } : {}), ...(b.tool_choice ? { tool_choice: b.tool_choice } : {}) };
        const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(body) });
        const out = await r.json();
        if (!r.ok) return json({ error: out?.error?.message || ('Claude API error ' + r.status) }, r.status);
        return json(out);
      }
      if (!env.DB) return json({ error: 'D1 binding "DB" belum dipasang di Settings → Bindings.' }, 500);
      if (!tableReady) {
        await env.DB.prepare('CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (col, id))').run();
        tableReady = true;
      }
      // ---- dokumen ----
      if (parts[0] === 'c' && req.method === 'GET') {
        if (!parts[1]) {
          const r = await env.DB.prepare('SELECT col, COUNT(*) AS n FROM docs GROUP BY col ORDER BY col').all();
          return json({ collections: r.results });
        }
        const r = await env.DB.prepare('SELECT id, data FROM docs WHERE col = ?').bind(parts[1]).all();
        const docs = {};
        for (const row of r.results) docs[row.id] = JSON.parse(row.data);
        return json({ docs });
      }
      if (parts[0] === 'w' && req.method === 'POST') {
        const { ops } = await req.json();
        if (!Array.isArray(ops)) return json({ error: 'ops harus array' }, 400);
        const del = env.DB.prepare('DELETE FROM docs WHERE col = ? AND id = ?');
        const put = env.DB.prepare('INSERT INTO docs (col, id, data) VALUES (?, ?, ?) ON CONFLICT(col, id) DO UPDATE SET data = excluded.data');
        const stmts = ops.map(o => o.t === 'del' ? del.bind(String(o.col), String(o.id)) : put.bind(String(o.col), String(o.id), JSON.stringify(o.data ?? {})));
        for (let i = 0; i < stmts.length; i += 100) await env.DB.batch(stmts.slice(i, i + 100));
        return json({ ok: true, n: stmts.length });
      }
      // ---- file ----
      if (parts[0] === 'f' && parts.length > 1) {
        if (!env.FILES) return json({ error: 'KV binding "FILES" belum dipasang di Settings → Bindings.' }, 500);
        const key = parts.slice(1).join('/');
        if (req.method === 'PUT') {
          const buf = await req.arrayBuffer();
          if (buf.byteLength > 25 * 1024 * 1024) return json({ error: 'File maksimal 25 MB' }, 413);
          await env.FILES.put(key, buf, { metadata: { type: req.headers.get('Content-Type') || 'application/octet-stream' } });
          return json({ ok: true, key });
        }
        if (req.method === 'GET') {
          const o = await env.FILES.getWithMetadata(key, { type: 'arrayBuffer' });
          if (!o.value) return new Response('Not found', { status: 404, headers: CORS });
          return new Response(o.value, { headers: { ...CORS, 'Content-Type': o.metadata?.type || 'application/octet-stream', 'Cache-Control': 'public, max-age=86400' } });
        }
        if (req.method === 'DELETE') { await env.FILES.delete(key); return json({ ok: true }); }
      }
      if (!parts.length) return json({ ok: true, service: 'lms-mock storage' });
      return json({ error: 'Not found' }, 404);
    } catch (err) {
      return json({ error: err.message || String(err) }, 500);
    }
  },
};
