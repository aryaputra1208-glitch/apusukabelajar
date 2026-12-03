/* Lapisan penyimpanan mockup: Cloudflare Worker (D1 + KV) kalau STORAGE_URL diisi,
   kalau kosong → localStorage browser (mode lokal). Dipakai oleh fb/firebase-*.js. */
import { STORAGE_URL } from './config.js?v=20261203b';
const BASE = String(STORAGE_URL || '').replace(/\/+$/, '');
export const REMOTE = !!BASE;
const enc = s => String(s).split('/').map(encodeURIComponent).join('/');
async function req(url, opt) {
  let r;
  try { r = await fetch(url, opt); } catch (e) { const err = new Error('Tidak bisa terhubung ke penyimpanan mockup (' + e.message + ')'); err.code = 'unavailable'; throw err; }
  if (!r.ok) { let m = r.status + ''; try { m = (await r.json()).error || m; } catch (_) {} const err = new Error('Penyimpanan mockup error: ' + m); err.code = 'internal'; throw err; }
  return r;
}
const LK = col => 'mockdb:' + col;
export async function loadCol(col) {
  if (REMOTE) return (await (await req(`${BASE}/c/${encodeURIComponent(col)}`)).json()).docs || {};
  try { return JSON.parse(localStorage.getItem(LK(col)) || '{}'); } catch (_) { return {}; }
}
export async function writeOps(ops) {
  if (!ops.length) return;
  if (REMOTE) { for (let i = 0; i < ops.length; i += 400) await req(`${BASE}/w`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ops: ops.slice(i, i + 400) }) }); return; }
  const byCol = {};
  for (const o of ops) { const c = byCol[o.col] || (byCol[o.col] = await loadCol(o.col)); if (o.t === 'del') delete c[o.id]; else c[o.id] = o.data; }
  for (const [col, docs] of Object.entries(byCol)) localStorage.setItem(LK(col), JSON.stringify(docs));
}
export async function putFile(path, file) {
  if (REMOTE) { await req(`${BASE}/f/${enc(path)}`, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file }); return `${BASE}/f/${enc(path)}`; }
  const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); });
  try { localStorage.setItem('mockfile:' + path, url); } catch (_) { throw new Error('File terlalu besar untuk mode lokal.'); }
  return url;
}
export function fileUrl(path) { return REMOTE ? `${BASE}/f/${enc(path)}` : (localStorage.getItem('mockfile:' + path) || ''); }
