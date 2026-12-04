/* Pengganti firebase-firestore (mockup). API yang dipakai halaman tetap sama;
   data diambil per koleksi dari backend.js lalu difilter di browser. */
import { loadCol, writeOps } from './backend.js?v=20261203b';

const cache = {}; // koleksi → Promise<{id: data}> (per halaman)
const colData = col => (cache[col] || (cache[col] = loadCol(col).catch(e => { delete cache[col]; throw e; })));
let autoN = 0;
const autoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + (autoN++).toString(36);
const SENT = { ts: { __sv: 'ts' }, del: { __sv: 'del' } };

export class Timestamp {
  constructor(seconds, nanoseconds = 0) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
  toDate() { return new Date(this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6)); }
  toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
  isEqual(o) { return o && o.seconds === this.seconds && o.nanoseconds === this.nanoseconds; }
  valueOf() { return String(this.toMillis()).padStart(15, '0'); }
  toJSON() { return { seconds: this.seconds, nanoseconds: this.nanoseconds }; }
  static now() { return Timestamp.fromMillis(Date.now()); }
  static fromDate(d) { return Timestamp.fromMillis(d.getTime()); }
  static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
}
const isTsLike = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 2 && typeof v.seconds === 'number' && typeof v.nanoseconds === 'number';
function hydrate(v) {
  if (Array.isArray(v)) return v.map(hydrate);
  if (isTsLike(v)) return new Timestamp(v.seconds, v.nanoseconds);
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = hydrate(x); return o; }
  return v;
}
const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

export function getFirestore() { return { type: 'db' }; }
export function collection(db, ...p) { const path = p.join('/'); return { type: 'col', col: path, path, id: path.split('/').pop() }; }
export function doc(a, ...p) {
  if (a && a.type === 'col' && !p.length) { const id = autoId(); return { type: 'doc', col: a.col, id, path: a.col + '/' + id }; }
  const parts = (a && a.type === 'col' ? [a.col, ...p] : p).join('/').split('/');
  const id = parts.pop(); const col = parts.join('/');
  return { type: 'doc', col, id, path: col + '/' + id };
}
export function where(f, op, v) { return { k: 'where', f, op, v }; }
export function limit(n) { return { k: 'limit', n }; }
export function orderBy(f, d = 'asc') { return { k: 'order', f, d }; }
export function query(c, ...cs) { return { type: 'col', col: c.col, cs: [...(c.cs || []), ...cs] }; }
export function serverTimestamp() { return SENT.ts; }
export function deleteField() { return SENT.del; }
export function arrayUnion(...v) { return { __au: v }; }
export function arrayRemove(...v) { return { __ar: v }; }
export function increment(n) { return { __inc: n }; }

const getF = (o, f) => (f === '__name__' ? undefined : f.split('.').reduce((x, k) => (x == null ? x : x[k]), o));
const norm = x => (x instanceof Timestamp || isTsLike(x) ? (x.seconds * 1e9 + x.nanoseconds) : x instanceof Date ? x.getTime() * 1e6 : x);
const eq = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
function match(d, w) {
  const x = getF(d, w.f), v = w.v;
  switch (w.op) {
    case '==': return eq(x, v);
    case '!=': return x !== undefined && !eq(x, v);
    case '<': return x != null && norm(x) < norm(v);
    case '<=': return x != null && norm(x) <= norm(v);
    case '>': return x != null && norm(x) > norm(v);
    case '>=': return x != null && norm(x) >= norm(v);
    case 'in': return v.some(y => eq(x, y));
    case 'not-in': return x !== undefined && !v.some(y => eq(x, y));
    case 'array-contains': return Array.isArray(x) && x.some(y => eq(y, v));
    case 'array-contains-any': return Array.isArray(x) && x.some(y => v.some(z => eq(y, z)));
  }
  return false;
}
const snapDoc = (col, id, data) => ({
  id, ref: { type: 'doc', col, id, path: col + '/' + id },
  exists: () => data !== undefined, data: () => (data === undefined ? undefined : hydrate(clone(data))),
  get: f => hydrate(clone(getF(data, f))),
});
export async function getDoc(r) { const c = await colData(r.col); return snapDoc(r.col, r.id, c[r.id]); }
export const getDocFromServer = getDoc;
export async function getDocs(q) {
  const c = await colData(q.col);
  let rows = Object.entries(c);
  (q.cs || []).filter(x => x.k === 'where').forEach(w => { rows = rows.filter(([, d]) => match(d, w)); });
  const ords = (q.cs || []).filter(x => x.k === 'order');
  if (ords.length) rows.sort((a, b) => { for (const o of ords) { const x = norm(getF(a[1], o.f)), y = norm(getF(b[1], o.f)); if (x === y) continue; return (x > y ? 1 : -1) * (o.d === 'desc' ? -1 : 1); } return 0; });
  const lim = (q.cs || []).find(x => x.k === 'limit'); if (lim) rows = rows.slice(0, lim.n);
  const docs = rows.map(([id, d]) => snapDoc(q.col, id, d));
  return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f) };
}
export const getDocsFromServer = getDocs;
export async function getCountFromServer(q) { const s = await getDocs(q); return { data: () => ({ count: s.size }) }; }

function resolve(v, old) {
  if (v === SENT.ts || (v && v.__sv === 'ts')) return { seconds: Math.floor(Date.now() / 1000), nanoseconds: (Date.now() % 1000) * 1e6 };
  if (v instanceof Timestamp) return { seconds: v.seconds, nanoseconds: v.nanoseconds };
  if (v instanceof Date) return { seconds: Math.floor(v.getTime() / 1000), nanoseconds: (v.getTime() % 1000) * 1e6 };
  if (v && typeof v === 'object' && v.__au) return [...(Array.isArray(old) ? old : []), ...v.__au.filter(x => !(Array.isArray(old) ? old : []).some(y => eq(x, y)))];
  if (v && typeof v === 'object' && v.__ar) return (Array.isArray(old) ? old : []).filter(x => !v.__ar.some(y => eq(x, y)));
  if (v && typeof v === 'object' && v.__inc !== undefined) return (Number(old) || 0) + v.__inc;
  if (v === undefined) throw new Error('Function setDoc() called with invalid data. Unsupported field value: undefined');
  if (Array.isArray(v)) return v.map(x => resolve(x));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) { if (x === SENT.del || (x && x.__sv === 'del')) continue; o[k] = resolve(x, old && old[k]); } return o; }
  return v;
}
const isPlain = v => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Timestamp) && !(v instanceof Date) && !v.__au && !v.__ar && v.__inc === undefined && !v.__sv;
function mergeInto(oldObj, data) {
  const out = clone(oldObj) || {};
  for (const [k, v] of Object.entries(data)) {
    if (v === SENT.del || (v && v.__sv === 'del')) { delete out[k]; continue; }
    out[k] = isPlain(v) && isPlain(out[k]) ? mergeInto(out[k], v) : resolve(v, out[k]);
  }
  return out;
}
async function computeSet(r, data, opt) { const c = await colData(r.col); return opt && (opt.merge || opt.mergeFields) && c[r.id] ? mergeInto(c[r.id], data) : resolve(data); }
async function computeUpdate(r, data) {
  const c = await colData(r.col);
  if (!c[r.id]) { const e = new Error(`No document to update: ${r.col}/${r.id}`); e.code = 'not-found'; throw e; }
  const d = clone(c[r.id]);
  for (const [path, v] of Object.entries(data)) {
    const ks = path.split('.'); let o = d;
    ks.slice(0, -1).forEach(k => { o[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}; o = o[k]; });
    const last = ks[ks.length - 1];
    if (v === SENT.del || (v && v.__sv === 'del')) delete o[last]; else o[last] = resolve(v, o[last]);
  }
  return d;
}
async function commit(list) { // list: [{col,id,data|null}]
  await writeOps(list.map(x => (x.data === null ? { t: 'del', col: x.col, id: x.id } : { t: 'set', col: x.col, id: x.id, data: x.data })));
  for (const x of list) { const c = await colData(x.col); if (x.data === null) delete c[x.id]; else c[x.id] = x.data; }
}
export async function setDoc(r, data, opt) { await commit([{ col: r.col, id: r.id, data: await computeSet(r, data, opt) }]); }
export async function updateDoc(r, data, ...rest) {
  if (typeof data === 'string') { const o = {}; const a = [data, ...rest]; for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1]; data = o; }
  await commit([{ col: r.col, id: r.id, data: await computeUpdate(r, data) }]);
}
export async function addDoc(c, data) { const r = doc(c); await setDoc(r, data); return r; }
export async function deleteDoc(r) { await commit([{ col: r.col, id: r.id, data: null }]); }
export function writeBatch() {
  const ops = [];
  const b = {
    set(r, d, o) { ops.push(async st => { st[r.path] = { col: r.col, id: r.id, data: st[r.path]?.data && o && o.merge ? mergeInto(st[r.path].data, d) : await computeSet(r, d, o) }; }); return b; },
    update(r, d) { ops.push(async st => { const base = st[r.path]?.data; st[r.path] = { col: r.col, id: r.id, data: base ? (await (async () => { const tmp = clone(base); for (const [p, v] of Object.entries(d)) { const ks = p.split('.'); let o = tmp; ks.slice(0, -1).forEach(k => { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k]; }); const l = ks[ks.length - 1]; if (v && v.__sv === 'del') delete o[l]; else o[l] = resolve(v, o[l]); } return tmp; })()) : await computeUpdate(r, d) }; }); return b; },
    delete(r) { ops.push(async st => { st[r.path] = { col: r.col, id: r.id, data: null }; }); return b; },
    async commit() { const st = {}; for (const f of ops) await f(st); await commit(Object.values(st)); },
  };
  return b;
}
export async function runTransaction(db, fn) {
  const b = writeBatch();
  const tx = { get: getDoc, set: (r, d, o) => { b.set(r, d, o); return tx; }, update: (r, d) => { b.update(r, d); return tx; }, delete: r => { b.delete(r); return tx; } };
  const out = await fn(tx); await b.commit(); return out;
}
export function onSnapshot(q, cb, errCb) { (q.type === 'doc' ? getDoc(q) : getDocs(q)).then(cb, errCb || (() => {})); return () => {}; }
export function enableIndexedDbPersistence() { return Promise.resolve(); }
export function initializeFirestore() { return getFirestore(); }
export function persistentLocalCache() { return {}; }
