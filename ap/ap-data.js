/* Assessment Portal (TPAC) — data & logika bersama.
   Dipakai semua halaman ap/*.html dan ap-shell.js. */
import { db, onAuth, ensureUserProfile, isAcTeam } from '../firebase-shared.js?v=20261204b';
import { collection, getDocs, doc, getDoc, query, where } from '../fb/firebase-firestore.js?v=20261204a';
import { acNormalize } from '../competency-shared.js?v=20261204a';

export { db };
export const F = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const f1 = n => (n == null || isNaN(n) ? '–' : (Math.round(n * 10) / 10).toLocaleString('id-ID'));
export const f2 = n => (n == null || isNaN(n) ? '–' : (Math.round(n * 100) / 100).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const pct = n => (n == null || isNaN(n) ? '–' : Math.round(n) + '%');
export const todayISO = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function toast(msg) { let t = F('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => t.style.display = 'none', 3200); }
export const grab = async (col, ...wh) => { const s = await getDocs(wh.length ? query(collection(db, col), ...wh) : collection(db, col)); const o = []; s.forEach(d => o.push({ id: d.id, ...d.data() })); return o; };

/* ---------- pengaturan (settings/apConfig) ---------- */
export const AP_DEFAULTS = {
  instruments: [
    { id: 'iq', nama: 'IQ', tipe: 'score', bobot: 40, catatan: 'e.g. CFIT / IST (administered by a psychologist / vendor)',
      norms: [{ min: 0, max: 89, label: 'Below Average', poin: 1 }, { min: 90, max: 99, label: 'Low Average', poin: 2 }, { min: 100, max: 109, label: 'Average', poin: 3 }, { min: 110, max: 119, label: 'Above Average', poin: 4 }, { min: 120, max: 200, label: 'Superior', poin: 5 }] },
    { id: 'disc', nama: 'DISC', tipe: 'profile', bobot: 0, dims: ['D', 'I', 'S', 'C'], catatan: 'Information only — not part of the potential score' },
    { id: 'la', nama: 'Learning Agility', tipe: 'scale', bobot: 40, catatan: 'Assessor rating 1–5' },
    { id: 'mot', nama: 'Motivation', tipe: 'scale', bobot: 20, catatan: 'Assessor rating 1–5' },
  ],
  methods: ['Behavioral Event Interview (BEI)', 'In-Basket', 'Role Play', 'Leaderless Group Discussion (LGD)', 'Presentation'],
  probation: { months: 3, flagMonth: 2, threshold: 100, dueDays: 7 },
  gapFlag: 2, // selisih skor antar asesor/metode yang perlu dibahas saat integrasi
};
export function apNormalize(c) {
  const o = { ...AP_DEFAULTS, ...(c || {}) };
  o.instruments = Array.isArray(c?.instruments) ? c.instruments : AP_DEFAULTS.instruments;
  o.methods = Array.isArray(c?.methods) && c.methods.length ? c.methods : AP_DEFAULTS.methods;
  o.probation = { ...AP_DEFAULTS.probation, ...(c?.probation || {}) };
  return JSON.parse(JSON.stringify(o));
}
export async function loadApConfig() { const s = await getDoc(doc(db, 'settings', 'apConfig')).catch(() => null); return apNormalize(s && s.exists() ? s.data() : null); }
export async function loadAcConfig() { const s = await getDoc(doc(db, 'settings', 'acConfig')).catch(() => null); return acNormalize(s && s.exists() ? s.data() : null); }

/* ---------- potensi ---------- */
/** nilai satu instrumen → { label, poin } (poin 1–5 dipakai untuk saran Skor Potensi) */
export function instrumentResult(inst, v) {
  if (v == null || v === '') return null;
  if (inst.tipe === 'score') { const n = Number(v); if (isNaN(n)) return null; const b = (inst.norms || []).find(x => n >= Number(x.min) && n <= Number(x.max)); return { label: b ? b.label : 'Out of norm range', poin: b ? Number(b.poin) : null }; }
  if (inst.tipe === 'scale') { const n = Number(v); return isNaN(n) ? null : { label: String(n), poin: n }; }
  if (inst.tipe === 'profile') {
    const dims = inst.dims || []; const vals = dims.map(d => [d, Number(v?.[d])]).filter(([, n]) => !isNaN(n));
    if (!vals.length) return null; const sorted = [...vals].sort((a, b) => b[1] - a[1]);
    const top = sorted[0][1]; const dom = sorted.filter(([, n]) => n >= top * 0.9).slice(0, 2).map(([d]) => d).join('-');
    return { label: dom, poin: null };
  }
  if (inst.tipe === 'category') return { label: String(v), poin: null };
  return null;
}
/** saran Skor Potensi = rata-rata berbobot poin instrumen yang punya bobot > 0 dan sudah diisi */
export function suggestPotential(instruments, values) {
  let s = 0, w = 0;
  for (const inst of instruments) { const b = Number(inst.bobot) || 0; if (!b) continue; const r = instrumentResult(inst, values?.[inst.id]); if (r?.poin == null) continue; s += r.poin * b; w += b; }
  return w ? Math.round((s / w) * 100) / 100 : null;
}
/** ringkasan teks untuk TMS (acResults.potensiDetail) */
export function potentialDetail(instruments, values) {
  const o = {};
  for (const inst of instruments) { const v = values?.[inst.id]; const r = instrumentResult(inst, v); if (!r) continue;
    o[inst.nama] = inst.tipe === 'profile' ? `${r.label} (${(inst.dims || []).map(d => `${d} ${v[d] ?? '-'}`).join(', ')})` : inst.tipe === 'score' ? `${v} · ${r.label}` : r.label; }
  return o;
}

/* ---------- probation ---------- */
export function addMonths(iso, n) { const d = new Date(iso + 'T00:00:00Z'); const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return d.toISOString().slice(0, 10); }
export const addDays = (iso, n) => new Date(new Date(iso + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
/** periode bulan ke-k: [mulai, selesai) + batas isi */
export function monthWindow(p, k, cfg) { const from = addMonths(p.startDate, k - 1), to = addMonths(p.startDate, k); return { from, to, due: addDays(to, cfg.probation.dueDays) }; }
export const AGG = { sum: 'Total of the months', avg: 'Average of the months', last: 'Latest month' };
export const AGG_ID = { sum: 'Jumlah semua bulan', avg: 'Rata-rata bulanan', last: 'Nilai bulan terakhir' };
/** nilai yang dipakai: approved saja (atau semua yang sudah dikirim kalau includePending) */
function monthVals(p, includePending) {
  const out = {};
  for (let k = 1; k <= (p.months || 3); k++) { const m = p.realisasi?.[k]; if (!m) continue; if (m.status === 'approved' || (includePending && m.status === 'submitted')) out[k] = m.values || {}; }
  return out;
}
/** capaian per KPI & total; proyeksi akhir periode dari tren bulan yang ada (opsi a) */
export function probationCalc(p, cfg, { includePending = false } = {}) {
  const N = p.months || cfg.probation.months || 3; const mv = monthVals(p, includePending); const ks = Object.keys(mv).map(Number).sort((a, b) => a - b);
  const kpis = (p.kpis || []).map(kpi => {
    const vals = ks.map(k => Number(mv[k][kpi.id])).filter(n => !isNaN(n));
    let actual = null, proj = null;
    if (vals.length) {
      if (kpi.agregasi === 'avg') { actual = vals.reduce((a, b) => a + b, 0) / vals.length; proj = actual; }
      else if (kpi.agregasi === 'last') { actual = vals[vals.length - 1]; proj = vals.length >= 2 ? vals[vals.length - 1] + (vals[vals.length - 1] - vals[vals.length - 2]) * (N - vals.length) : actual; }
      else { actual = vals.reduce((a, b) => a + b, 0); proj = vals.length >= N ? actual : (actual / vals.length) * N; }
    }
    const t = Number(kpi.target);
    const ach = v => (v == null || !t ? null : kpi.arah === 'lower' ? (v <= 0 ? 120 : Math.min(120, (t / v) * 100)) : Math.min(120, (v / t) * 100));
    return { kpi, n: vals.length, actual, proj, achActual: ach(actual), achProj: ach(proj) };
  });
  const tw = kpis.reduce((a, x) => a + (Number(x.kpi.bobot) || 0), 0) || 1;
  const wsum = key => kpis.some(x => x[key] != null) ? kpis.reduce((a, x) => a + (x[key] ?? 0) * (Number(x.kpi.bobot) || 0), 0) / tw : null;
  return { kpis, monthsDone: ks.length, score: wsum('achActual'), projScore: wsum('achProj') };
}
/** status ringkas sebuah probation untuk dashboard */
export function probationStatus(p, cfg, today = todayISO()) {
  const N = p.months || 3; const c = probationCalc(p, cfg);
  const end = addMonths(p.startDate, N);
  const curMonth = Math.min(N, Math.max(0, Math.floor(monthsBetween(p.startDate, today)) + 1));
  const overdue = [], pending = [], revision = [];
  for (let k = 1; k <= N; k++) { const w = monthWindow(p, k, cfg); const m = p.realisasi?.[k];
    if (m?.status === 'submitted') pending.push(k);
    else if (m?.status === 'revision') revision.push(k);
    else if (p.kpiAgreed && m?.status !== 'approved' && today > w.due) overdue.push(k); } // terlambat hanya dihitung setelah KPI disepakati
  const risk = p.decision ? false : (c.monthsDone >= cfg.probation.flagMonth && c.projScore != null && c.projScore < Number(cfg.probation.threshold));
  const early = !p.decision && !risk && c.monthsDone >= 1 && c.projScore != null && c.projScore < Number(cfg.probation.threshold);
  let stage = p.decision ? 'decided' : !(p.kpis || []).length || !p.kpiAgreed ? 'kpi' : today >= end && c.monthsDone >= N ? 'decision' : 'running';
  return { ...c, end, curMonth, overdue, pending, revision, risk, early, stage };
}
function monthsBetween(a, b) { const x = new Date(a + 'T00:00:00Z'), y = new Date(b + 'T00:00:00Z'); return (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + (y.getUTCMonth() - x.getUTCMonth()) - (y.getUTCDate() < x.getUTCDate() ? 1 : 0); }
export const STAGE = { kpi: 'KPI Setting', running: 'Running', decision: 'Awaiting Decision', decided: 'Decided' };
export const STAGE_ID = { kpi: 'Penyusunan KPI', running: 'Berjalan', decision: 'Menunggu Keputusan', decided: 'Selesai' };
export const DECISION = { pass: 'Passed', extend: 'Extended', fail: 'Not Passed' };
export const DECISION_ID = { pass: 'Lulus', extend: 'Diperpanjang', fail: 'Tidak Lulus' };

/* ---------- assessment kompetensi ---------- */
export const ratingId = (batchId, nik, method, email) => `${batchId}__${nik}__${method.replace(/[^\w]+/g, '_')}__${String(email).toLowerCase().replace(/[^\w]+/g, '_')}`;
export const finalId = (batchId, nik) => `${batchId}__${nik}`;
/** rekap satu peserta: per kompetensi → skor dari tiap metode/asesor, saran (rata-rata), selisih */
export function integrate(batch, ratings, nik, gapFlag = 2) {
  const mine = ratings.filter(r => r.nik === nik && r.status === 'submitted');
  return (batch.competencies || []).map(cid => {
    const cells = [];
    for (const r of mine) { const s = r.scores?.[cid]; if (s?.s != null && s.s !== '') cells.push({ method: r.method, assessor: r.assessorNama || r.assessor, s: Number(s.s), ev: s.ev || '' }); }
    const vals = cells.map(c => c.s);
    const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100 : null;
    const spread = vals.length ? Math.max(...vals) - Math.min(...vals) : 0;
    return { cid, cells, avg, spread, flag: spread >= gapFlag };
  });
}
/** penugasan asesor: [{email, nama, methods:[]}] → metode yang dia nilai */
export const methodsOf = (batch, email) => (batch.assessors || []).filter(a => String(a.email).toLowerCase() === String(email).toLowerCase()).flatMap(a => a.methods || []);

/* ---------- peran & boot halaman ---------- */
export async function rolesFor(profile) {
  const email = String(profile.email || '').toLowerCase();
  const tpac = profile.role === 'admin' || await isAcTeam(profile);
  const [asB, prob, atas] = await Promise.all([
    grab('apBatches', where('assessorEmails', 'array-contains', email)).catch(() => []),
    grab('apProbation', where('email', '==', email)).catch(() => []),
    grab('apProbation', where('atasanEmail', '==', email)).catch(() => []),
  ]);
  return { tpac, admin: profile.role === 'admin', assessor: asB.length > 0, probationer: prob.length > 0, atasan: atas.length > 0, email };
}
/** pasang halaman: cek login & peran, lalu panggil init(profile, roles). allow = daftar peran yang boleh */
export function bootPage({ allow, init, lang = 'en' }) {
  onAuth(async (user) => {
    const gate = F('gate'), shell = F('appShell');
    const deny = (t, s) => { gate.style.display = 'block'; shell.style.display = 'none'; F('gateTitle').textContent = t; F('gateSub').innerHTML = s; };
    try {
      if (!user || user.isAnonymous) return deny(lang === 'id' ? 'Silakan masuk' : 'Please sign in', `<a href="../index.html">${lang === 'id' ? 'Masuk di sini' : 'Sign in here'}</a>.`);
      const profile = await ensureUserProfile(user);
      const roles = await rolesFor(profile);
      if (!allow.some(r => roles[r])) {
        const home = roles.tpac ? 'index.html' : roles.assessor ? 'rate.html' : roles.atasan ? 'probation-review.html' : roles.probationer ? 'my-probation.html' : null;
        if (home && !location.pathname.endsWith('/' + home)) return location.replace(home);
        return deny(lang === 'id' ? 'Tidak ada akses' : 'Access denied', lang === 'id' ? 'Halaman ini untuk tim Talent Placement &amp; Assessment Center. <a href="../index.html">Kembali ke LMS</a>.' : 'The Assessment Portal is for the Talent Placement &amp; Assessment Center team. <a href="../index.html">Back to LMS</a>.');
      }
      gate.style.display = 'none'; shell.style.display = 'block';
      F('userAvatar').src = profile.photoURL || ''; F('userName').textContent = profile.displayName || profile.email;
      await init(profile, roles);
    } catch (err) { console.error('Portal error', err); showErr((lang === 'id' ? 'Terjadi kesalahan: ' : 'Something went wrong: ') + (err.message || err)); }
    finally { window.appReady?.(); }
  });
}
export function showErr(msg) { let b = F('apErr'); if (!b) { b = document.createElement('div'); b.id = 'apErr'; b.style.cssText = 'background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;border-radius:12px;padding:12px 16px;margin-bottom:16px;font-size:13px;'; document.querySelector('.wrap')?.prepend(b); } b.textContent = msg; }
