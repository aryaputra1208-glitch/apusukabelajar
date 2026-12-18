// Talent Search — tombol AI di kanan bawah semua halaman TMS (khusus admin).
// Claude menerjemahkan pertanyaan menjadi filter (lewat Worker /ai/claude); pencarian dijalankan di browser pada data TMS.
import { db } from '../firebase-shared.js?v=20261204b';
import { KATEGORI_ORDER, escapeHtml, periodeRank, periodeLabel, gapsFor, applyAc, havNormalize, havPlace, planApproval, APPROVAL_STATUS } from '../competency-shared.js?v=20261204a';
import { probationStatus, loadApConfig, DECISION } from '../ap/ap-data.js?v=20261208a';
import { collection, getDocs, doc, getDoc } from '../fb/firebase-firestore.js?v=20261204a';
import { STORAGE_URL } from '../fb/config.js?v=20261203b';
import { iconSvg } from '../lms-icons.js';

const esc = escapeHtml;
const fmt = v => v == null || v === '' ? '–' : typeof v === 'number' ? String(Math.round(v * 100) / 100).replace('.', ',') : Array.isArray(v) ? v.join(', ') : String(v);
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const years = d => d ? Math.floor((new Date(today) - new Date(d)) / (365.25 * 864e5) * 10) / 10 : null;
let rows = [], comps = [], havCfg, fields = [], history = [];

/* ---------- data: satu baris per karyawan aktif ---------- */
async function load(){
  const grab = async n => { const s = await getDocs(collection(db, n)); const o = []; s.forEach(d => o.push({ id: d.id, ...d.data() })); return o; };
  const [emps, asses, compAll, acRes, acCfgSnap, havSnap, probs, plans, apCfg] = await Promise.all([grab('employees'), grab('assessments'), grab('competencies'), grab('acResults'),
    getDoc(doc(db, 'settings', 'acConfig')).catch(() => null), getDoc(doc(db, 'settings', 'havConfig')).catch(() => null), grab('apProbation'), grab('developmentPlans'), loadApConfig()]);
  havCfg = havNormalize(havSnap?.exists() ? havSnap.data() : null);
  comps = compAll.filter(c => c.kategori !== 'Technical').sort((a, b) => (KATEGORI_ORDER.indexOf(a.kategori) - KATEGORI_ORDER.indexOf(b.kategori)) || ((a.urutan ?? 999) - (b.urutan ?? 999)));
  applyAc(asses, acRes, acCfgSnap?.exists() ? acCfgSnap.data() : null);
  const latest = {}; asses.forEach(a => { if(!latest[a.nik] || periodeRank(a.periode) > periodeRank(latest[a.nik].periode)) latest[a.nik] = a; });
  const probBy = {}; probs.forEach(p => { if(!probBy[p.nik] || String(p.startDate) > String(probBy[p.nik].startDate)) probBy[p.nik] = p; });
  const planBy = {}; plans.forEach(p => { if(!planBy[p.nik] || (p.periodeRank || 0) > (planBy[p.nik].periodeRank || 0)) planBy[p.nik] = p; });
  const cname = Object.fromEntries(comps.map(c => [c.id, c.nama]));
  rows = emps.map(e => ({ ...e, nik: e.nik || e.id })).filter(e => (e.status || 'Aktif') === 'Aktif' && !(e.tanggalResign && e.tanggalResign <= today)).map(e => {
    const a = latest[e.nik]; const p = probBy[e.nik]; const pl = planBy[e.nik]; const hp = a ? havPlace(a, havCfg, comps) : null;
    const pot = a ? (a.acPotensi ?? a.skorPotensi ?? null) : null;
    const gaps = a ? gapsFor(a.kompetensi || {}, 3) : [];
    const det = a?.ac?.potensiDetail || {}; const iq = parseFloat(String(det.IQ || '').match(/\d+/)?.[0]); const disc = String(det.DISC || '').split(' ')[0] || null;
    const r = { nik: e.nik, nama: e.nama, jabatan: e.jabatan || '', level: e.level || '', divisi: e.divisi || '', departemen: e.departemen || '', lokasi: e.lokasi || '', locationGroup: e.locationGroup || '',
      company: e.company || '', gender: e.gender === 'L' ? 'Male' : e.gender === 'P' ? 'Female' : '', usia: years(e.tanggalLahir), masaKerja: years(e.tanggalMasuk), statusPegawai: e.statusPegawai || '',
      periode: a ? periodeLabel(a.periode) : null, skorPA: a?.skorPA ?? null, skorKPI: a?.skorKPI ?? null, skorFinal: a?.skorFinal ?? null,
      kinerjaLevel: hp ? havCfg.perfLevels[hp.col].label : null, potensi: pot, potensiLevel: hp ? havCfg.potLevels[havCfg.size - 1 - hp.row].label : pot != null ? [...havCfg.potLevels].reverse().find(l => pot >= l.min)?.label : null,
      havBox: hp ? (hp.cell.name || null) : null, rekomendasiAC: a?.ac?.rekomendasi || null, tanggalAC: a?.ac?.tanggal || null, iq: isNaN(iq) ? null : iq, disc,
      jumlahGap: a ? gaps.length : null, gapKompetensi: gaps.map(g => cname[g.id] || g.id),
      probation: p ? (p.decision ? 'Probation ' + (DECISION[p.decision.result] || p.decision.result) : probationStatus(p, apCfg).risk ? 'On Probation – At Risk' : 'On Probation') : null,
      idp: pl ? (APPROVAL_STATUS[planApproval(pl).status] || planApproval(pl).status) : null, _periode: a?.periode || '' };
    comps.forEach(c => { r['komp:' + c.nama] = a?.kompetensi?.[c.id] ?? null; });
    return r;
  });
  const uniq = k => [...new Set(rows.map(r => r[k]).filter(Boolean))].sort();
  fields = [
    ['nama', 'text', 'employee name'], ['nik', 'text', 'employee ID'], ['jabatan', 'text', 'position title (use contains)'], ['level', 'enum', uniq('level')], ['divisi', 'enum', uniq('divisi')],
    ['departemen', 'enum', uniq('departemen')], ['lokasi', 'enum', uniq('lokasi')], ['locationGroup', 'enum', uniq('locationGroup')], ['company', 'enum', uniq('company')], ['gender', 'enum', ['Male', 'Female']],
    ['statusPegawai', 'enum', uniq('statusPegawai')], ['usia', 'number', 'age in years'], ['masaKerja', 'number', 'tenure in years'],
    ['skorPA', 'number', 'performance appraisal 1–5 (latest period)'], ['skorKPI', 'number', 'KPI score 1–5'], ['skorFinal', 'number', 'final performance score 1–5'],
    ['kinerjaLevel', 'enum', havCfg.perfLevels.map(l => l.label)], ['potensi', 'number', 'potential score 1–5 (Assessment Portal)'],
    ['potensiLevel', 'enum', havCfg.potLevels.map(l => l.label)], ['havBox', 'enum', [...new Set(havCfg.cells.flat().map(c => c.name).filter(Boolean))]],
    ['rekomendasiAC', 'enum', uniq('rekomendasiAC')], ['tanggalAC', 'date', 'date of latest assessment center (yyyy-mm-dd)'], ['iq', 'number', 'IQ score'], ['disc', 'enum', uniq('disc')],
    ['jumlahGap', 'number', 'number of leadership competencies below standard 3'], ['gapKompetensi', 'list', 'names of competencies below standard (use contains)'],
    ['probation', 'enum', uniq('probation')], ['idp', 'enum', uniq('idp')],
    ...comps.map(c => ['komp:' + c.nama, 'number', `${c.kategori} competency score 1–5 (standard 3)`]),
  ];
  return `${rows.length} active employees · ${rows.filter(r => r.skorFinal != null).length} with performance data · ${rows.filter(r => r.potensi != null).length} with potential score`;
}

/* ---------- Claude: pertanyaan → filter ---------- */
const TOOL = { name: 'talent_query', description: 'Search the employee talent table with structured filters.', input_schema: { type: 'object', properties: {
  reply: { type: 'string', description: 'One or two sentences in Bahasa Indonesia saying how you read the question (or asking a clarifying question).' },
  filters: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, op: { type: 'string', enum: ['eq', 'neq', 'in', 'not_in', 'contains', 'not_contains', 'gte', 'lte', 'gt', 'lt', 'exists', 'missing'] }, value: {} }, required: ['field', 'op'] } },
  sort: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, dir: { type: 'string', enum: ['asc', 'desc'] } }, required: ['field'] } },
  columns: { type: 'array', items: { type: 'string' }, description: 'Fields to show besides name, position and division (max 6), the ones the question is about.' },
  count_by: { type: 'string', description: 'Optional field to group and count the results by, when the user asks how many per X.' },
  limit: { type: 'integer', description: 'Max rows to list; default 50.' },
}, required: ['reply', 'filters'] } };
const system = () => `You are the Talent Search assistant in Anteraja's Talent Management System (an Indonesian logistics company). HR users ask in Indonesian or English. Always answer by calling the talent_query tool exactly once (never answer in plain text unless you must ask a clarifying question). Translate each question into ONE call of talent_query over this table (one row per active employee; the latest performance period is used). Today is ${today}.
Fields (name · type · allowed values or meaning):
${fields.map(([n, t, v]) => `- ${n} · ${t} · ${Array.isArray(v) ? v.join(' | ') : v}`).join('\n')}
Rules:
- Use only these field names. For enum fields use the exact values listed (case-insensitive match is applied). For jabatan and gapKompetensi use contains.
- "high potential" → potensiLevel eq the highest potential level; "high performer" → kinerjaLevel eq the highest performance level. "Siap promosi" → rekomendasiAC eq "Ready Now" (or HAV box with high performance and high potential if the user says so).
- "punya gap X" / "kurang di X" → komp:X lt 3 (standard is 3). "Kuat di X" → komp:X gte 4.
- Region names like Jabar or Jabodetabek usually live in departemen or locationGroup; choose the field whose values contain the term.
- Sort by what matters most for the question (e.g. potensi desc then skorFinal desc for successor candidates).
- Follow-up messages refine the previous search unless the user starts a new one.
- If the question cannot be answered with these fields, say so in reply and return filters: [] with limit 0.`;

async function ask(question){
  const msgs = [];
  history.slice(-6).forEach(h => { msgs.push({ role: 'user', content: h.q }); msgs.push({ role: 'assistant', content: 'Search used: ' + JSON.stringify(h.spec) }); });
  msgs.push({ role: 'user', content: question });
  const base = String(STORAGE_URL || '').replace(/\/+$/, '');
  if(!base) throw new Error('Talent Search needs the Cloudflare Worker (STORAGE_URL in fb/config.js).');
  const r = await fetch(base + '/ai/claude', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system: system(), messages: msgs, tools: [TOOL], max_tokens: 1200 }) });
  const out = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error(out.error || ('AI error ' + r.status));
  const tu = (out.content || []).find(c => c.type === 'tool_use');
  if(tu) return tu.input;
  const text = (out.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n').trim();
  const js = text.match(/\{[\s\S]*"filters"[\s\S]*\}/); // kadang model menulis JSON sebagai teks
  if(js){ try { return JSON.parse(js[0]); } catch(_) {} }
  if(text) return { reply: text, filters: [], limit: 0 }; // pertanyaan balik / penjelasan
  throw new Error('The AI did not return a search.');
}

/* ---------- jalankan filter ---------- */
const val = (r, f) => r[f];
const norm = v => String(v ?? '').trim().toLowerCase();
function test(r, { field, op, value }){
  const v = val(r, field); const arr = Array.isArray(value) ? value : [value];
  const isNum = typeof v === 'number' || (v == null && ['gte', 'lte', 'gt', 'lt'].includes(op));
  switch(op){
    case 'exists': return v != null && v !== '' && !(Array.isArray(v) && !v.length);
    case 'missing': return v == null || v === '' || (Array.isArray(v) && !v.length);
    case 'gte': return v != null && Number(v) >= Number(value); case 'lte': return v != null && Number(v) <= Number(value);
    case 'gt': return v != null && Number(v) > Number(value); case 'lt': return v != null && Number(v) < Number(value);
    case 'contains': return Array.isArray(v) ? v.some(x => arr.some(a => norm(x).includes(norm(a)))) : arr.some(a => norm(v).includes(norm(a)));
    case 'not_contains': return !test(r, { field, op: 'contains', value });
    case 'in': case 'eq': return Array.isArray(v) ? v.some(x => arr.some(a => norm(a) === norm(x))) : arr.some(a => isNum ? Number(a) === Number(v) : norm(a) === norm(v));
    case 'neq': case 'not_in': return !test(r, { field, op: 'eq', value });
    default: return true;
  }
}
function run(spec){
  const known = new Set(fields.map(f => f[0])); const bad = (spec.filters || []).filter(f => !known.has(f.field)).map(f => f.field);
  let list = rows.filter(r => (spec.filters || []).filter(f => known.has(f.field)).every(f => test(r, f)));
  const sorts = (spec.sort || []).filter(s => known.has(s.field));
  list.sort((a, b) => { for(const s of sorts){ const x = a[s.field], y = b[s.field]; if(x == null && y == null) continue; if(x == null) return 1; if(y == null) return -1;
    const c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y)); if(c) return s.dir === 'asc' ? c : -c; } return String(a.nama).localeCompare(String(b.nama)); });
  return { list, bad };
}
const label = f => ({ skorPA: 'PA', skorKPI: 'KPI', skorFinal: 'Final', kinerjaLevel: 'Performance', potensi: 'Potential', potensiLevel: 'Potential Level', havBox: 'HAV Box', rekomendasiAC: 'AC Recommendation', tanggalAC: 'AC Date', jumlahGap: 'Gaps', gapKompetensi: 'Gap Competencies', masaKerja: 'Tenure (yrs)', usia: 'Age', locationGroup: 'Location Group', statusPegawai: 'Employment', idp: 'IDP', iq: 'IQ', disc: 'DISC', nama: 'Name', nik: 'NIK', jabatan: 'Position', level: 'Level', divisi: 'Division', departemen: 'Department', lokasi: 'Location', company: 'Company', gender: 'Gender', probation: 'Probation' }[f] || (f.startsWith('komp:') ? f.slice(5) : f.charAt(0).toUpperCase() + f.slice(1)));
const OPS = { eq: '=', neq: '≠', in: 'is', not_in: 'is not', contains: 'contains', not_contains: 'excludes', gte: '≥', lte: '≤', gt: '>', lt: '<', exists: 'has value', missing: 'empty' };


const CSS = `
.ts-fab { position: fixed; right: 24px; bottom: 24px; width: 54px; height: 54px; border-radius: 50%; border: 0; background: var(--pink, #E6007A); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 70; box-shadow: 0 10px 28px rgba(230,0,122,.35); transition: transform .15s ease; }
.ts-fab:hover { transform: scale(1.06); } .ts-fab svg { width: 24px; height: 24px; }
.ts-panel { position: fixed; right: 24px; bottom: 90px; width: min(560px, calc(100vw - 32px)); height: min(640px, calc(100vh - 120px)); background: var(--surface, #fff); border: 1px solid var(--border, #e5e5ea); border-radius: 18px; box-shadow: 0 24px 60px rgba(0,0,0,.18); z-index: 70; display: none; flex-direction: column; overflow: hidden; }
.ts-panel.on { display: flex; }
.ts-h { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--border, #e5e5ea); }
.ts-h b { font-size: 15px; } .ts-h .ts-sub { font-size: 11.5px; color: var(--text-3, #86868b); }
.ts-h button { border: 0; background: none; font-size: 18px; cursor: pointer; color: var(--text-3, #86868b); }
.ts-body { flex: 1; overflow-y: auto; padding: 14px 18px; font-size: 13px; }
.ts-q { display: flex; justify-content: flex-end; margin-top: 14px; } .ts-q div { background: var(--pink, #E6007A); color: #fff; padding: 8px 12px; border-radius: 14px 14px 4px 14px; max-width: 85%; }
.ts-a { margin-top: 8px; } .ts-a .rp { line-height: 1.5; margin-bottom: 6px; }
.ts-crit { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 6px; } .ts-crit span { font-size: 11px; padding: 2px 8px; border-radius: 99px; background: rgba(120,120,128,.12); color: var(--text-2, #424245); }
.ts-cnt { font-size: 11.5px; color: var(--text-3, #86868b); margin-bottom: 6px; }
.ts-tbl { width: 100%; border-collapse: collapse; font-size: 12px; } .ts-tbl th { text-align: left; font-size: 10.5px; color: var(--text-3, #86868b); padding: 6px 6px; border-bottom: 1px solid var(--border, #e5e5ea); white-space: nowrap; }
.ts-tbl td { padding: 7px 6px; border-bottom: 1px solid var(--border, #e5e5ea); vertical-align: top; } .ts-tbl tr[data-nik] { cursor: pointer; } .ts-tbl tr[data-nik]:hover td { background: rgba(230,0,122,.05); }
.ts-tbl tr.seen td { background: rgba(230,0,122,.06); } .ts-tbl tr.seen td:first-child b::after { content: ' ✓'; color: var(--pink, #E6007A); font-weight: 600; }
.ts-tbl .m { color: var(--text-3, #86868b); font-size: 11px; } .ts-tbl .n { text-align: right; font-variant-numeric: tabular-nums; }
.ts-grp { border: 1px solid var(--border, #e5e5ea); border-radius: 10px; padding: 8px 12px; margin-bottom: 8px; } .ts-grp div { display: flex; justify-content: space-between; padding: 3px 0; }
.ts-err { color: #B91C1C; } .ts-think { color: var(--text-3, #86868b); }
.ts-in { display: flex; gap: 8px; padding: 12px 14px; border-top: 1px solid var(--border, #e5e5ea); }
.ts-in textarea { flex: 1; margin: 0; resize: none; height: 42px; font: inherit; font-size: 13px; padding: 10px 12px; border: 1px solid var(--border, #e5e5ea); border-radius: 12px; }
.ts-in button { border: 0; border-radius: 12px; background: var(--pink, #E6007A); color: #fff; padding: 0 16px; font-weight: 600; cursor: pointer; } .ts-in button:disabled { opacity: .5; }
@media (max-width: 600px) { .ts-panel { right: 16px; bottom: 84px; } .ts-fab { right: 16px; bottom: 16px; } }`;

function render(spec, el){
  const { list, bad } = run(spec); const lim = spec.limit === 0 ? 0 : Math.min(spec.limit || 50, 200);
  const cols = [...new Set((spec.columns || []).filter(c => fields.some(f => f[0] === c) && !['nama', 'jabatan', 'divisi'].includes(c)))].slice(0, 3);
  const crit = (spec.filters || []).map(f => `<span>${esc(label(f.field))} ${OPS[f.op] || f.op} ${['exists', 'missing'].includes(f.op) ? '' : esc(fmt(f.value))}</span>`).join('');
  let groups = '';
  if(spec.count_by && fields.some(f => f[0] === spec.count_by)){
    const g = {}; list.forEach(r => { const k = fmt(r[spec.count_by]); g[k] = (g[k] || 0) + 1; });
    groups = `<div class="ts-grp"><b>Count by ${esc(label(spec.count_by))}</b>${Object.entries(g).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div><span>${esc(k)}</span><b>${n}</b></div>`).join('')}</div>`;
  }
  el.innerHTML = `<div class="rp">${esc(spec.reply || '')}</div>${crit ? `<div class="ts-crit">${crit}</div>` : ''}${bad.length ? `<div class="ts-err">Ignored unknown fields: ${esc(bad.join(', '))}</div>` : ''}
    ${lim === 0 ? '' : `<div class="ts-cnt">${list.length} ${list.length === 1 ? 'person' : 'people'} found${list.length > lim ? ` · showing first ${lim}` : ''}</div>${groups}
    ${list.length ? `<table class="ts-tbl"><thead><tr><th>Name</th><th>Division</th>${cols.map(c => `<th>${esc(label(c))}</th>`).join('')}</tr></thead><tbody>
      ${list.slice(0, lim).map(r => `<tr data-nik="${esc(r.nik)}" data-per="${esc(r._periode)}"><td><b>${esc(r.nama)}</b><div class="m">${esc(r.jabatan)}</div></td><td>${esc(r.divisi)}<div class="m">${esc(r.level)}</div></td>${cols.map(c => `<td class="${typeof r[c] === 'number' ? 'n' : ''}">${esc(fmt(r[c]))}</td>`).join('')}</tr>`).join('')}
    </tbody></table>` : ''}`}`;
  el.querySelectorAll('tr[data-nik]').forEach(tr => { if(seen.has(tr.dataset.nik)) tr.classList.add('seen'); tr.onclick = () => { if(!tr.dataset.per) return; seen.add(tr.dataset.nik); persist({ open: false }); location.href = `profile.html?nik=${encodeURIComponent(tr.dataset.nik)}&periode=${encodeURIComponent(tr.dataset.per)}`; }; });
}

let mounted = false, loading = null;
// riwayat percakapan disimpan per sesi browser supaya tidak hilang saat pindah halaman (mis. buka Talent Profile)
const KEY = 'tmsTalentChat';
const seen = new Set();
let persist = () => {};
function restore(){ try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') || {}; } catch(_) { return {}; } }
export function mountTalentSearch(){
  if(mounted || document.querySelector('.ts-fab')) return; mounted = true;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const fab = document.createElement('button'); fab.className = 'ts-fab'; fab.title = 'Talent Search (AI)'; fab.setAttribute('aria-label', 'Talent Search'); fab.innerHTML = iconSvg('sparkles', { size: 24 });
  const pn = document.createElement('div'); pn.className = 'ts-panel'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Talent Search');
  pn.innerHTML = `<div class="ts-h"><div><b>Talent Search</b><div class="ts-sub" data-info>Ask in plain language. Employee data stays in your browser.</div></div><div style="display:flex;align-items:center;gap:4px;"><button data-clear title="Clear history" style="font-size:12px;">Clear</button><button data-x title="Close">×</button></div></div>
    <div class="ts-body" data-body><div data-thread></div></div>
    <div class="ts-in"><textarea data-q placeholder="Ask about your talent pool…"></textarea><button data-send>Search</button></div>`;
  document.body.append(fab, pn);
  const Q = s => pn.querySelector(s), thread = Q('[data-thread]'), body = Q('[data-body]');
  const ensure = () => loading || (loading = load().then(info => { Q('[data-info]').textContent = info; }).catch(err => { loading = null; throw err; }));
  persist = (extra = {}) => { try { sessionStorage.setItem(KEY, JSON.stringify({ open: pn.classList.contains('on'), items: history.slice(-20), scroll: body.scrollTop, seen: [...seen], ...extra })); } catch(_) {} };
  const open = () => { pn.classList.add('on'); Q('[data-q]').focus(); ensure().catch(err => console.error('Talent Search: gagal memuat data', err)); };
  fab.onclick = () => { if(pn.classList.contains('on')) pn.classList.remove('on'); else open(); persist(); };
  Q('[data-x]').onclick = () => { pn.classList.remove('on'); persist(); };
  Q('[data-clear]').onclick = () => { history.length = 0; seen.clear(); thread.innerHTML = ''; persist(); Q('[data-q]').focus(); };
  body.addEventListener('scroll', () => { clearTimeout(body._t); body._t = setTimeout(() => persist(), 200); });
  const addTurn = q => { const t = document.createElement('div'); t.innerHTML = `<div class="ts-q"><div>${esc(q)}</div></div><div class="ts-a"><div class="ts-think">Thinking…</div></div>`; thread.appendChild(t); return t; };
  // pulihkan riwayat sesi ini
  const saved = restore(); (saved.seen || []).forEach(n => seen.add(n));
  if((saved.items || []).length){
    history.push(...saved.items);
    const els = saved.items.map(h => addTurn(h.q).querySelector('.ts-a'));
    ensure().then(() => { saved.items.forEach((h, i) => render(h.spec, els[i])); body.scrollTop = saved.scroll || body.scrollHeight; })
      .catch(err => els.forEach(el => el.innerHTML = `<div class="ts-err">${esc(err.message)}</div>`));
  }
  if(saved.open) open();
  async function submit(text){
    const q = String(text || Q('[data-q]').value).trim(); if(!q) return;
    Q('[data-q]').value = ''; Q('[data-send]').disabled = true;
    const t = addTurn(q); body.scrollTop = body.scrollHeight; const el = t.querySelector('.ts-a');
    try { await ensure(); const spec = await ask(q); history.push({ q, spec }); render(spec, el); }
    catch(err){ console.error('Talent Search gagal:', err); el.innerHTML = `<div class="ts-err">${esc(err.message)}</div>`; }
    finally { Q('[data-send]').disabled = false; t.scrollIntoView({ block: 'start', behavior: 'smooth' }); Q('[data-q]').focus(); setTimeout(() => persist(), 400); }
  }
  Q('[data-send]').onclick = () => submit();
  Q('[data-q]').addEventListener('keydown', e => { if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); submit(); } });
}
