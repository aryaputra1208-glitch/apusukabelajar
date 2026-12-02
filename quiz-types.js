/* Quiz Types — satu file untuk semua tipe soal post-test LMS.
   Dipakai oleh: trainer-create-module (editor), trainee-learn & training-forms (pengerjaan + penilaian),
   admin-approval (pratinjau), trainer-submissions (rubrik upload).
   Satu post-test boleh berisi campuran tipe. Nilai = akurasi berbobot (0–100) dari soal yang dinilai otomatis;
   poin game (speed bonus, combo, dll) disimpan terpisah sebagai gameScore dan TIDAK memengaruhi nilai. */

export const GROUPS = {
  basic: { en: 'Basic', id: 'Dasar' },
  interactive: { en: 'Interactive', id: 'Interaktif' },
  scenario: { en: 'Scenario-Based', id: 'Berbasis Skenario' },
  game: { en: 'Gamified', id: 'Gamified' },
  manual: { en: 'Open / Manual Graded', id: 'Terbuka / Dinilai Manual' },
};

// grading: auto = dinilai otomatis · manual = dinilai trainer (tidak masuk nilai otomatis) · none = tidak dinilai
export const TYPES = [
  { id: 'multiple_choice', group: 'basic', en: 'Multiple Choice', idn: 'Pilihan Ganda', grading: 'auto', desc: 'One correct answer.' },
  { id: 'multi_answer', group: 'basic', en: 'Multiple Answer', idn: 'Pilihan Ganda (Banyak Jawaban)', grading: 'auto', desc: 'Select all correct answers. Partial score, wrong picks reduce it.' },
  { id: 'true_false', group: 'basic', en: 'True / False', idn: 'Benar / Salah', grading: 'auto', desc: 'A statement the trainee marks true or false.' },
  { id: 'ordering', group: 'interactive', en: 'Ordering / Sequencing', idn: 'Mengurutkan', grading: 'auto', desc: 'Put process steps in the right order. 1 point per correct position.' },
  { id: 'matching', group: 'interactive', en: 'Matching', idn: 'Menjodohkan', grading: 'auto', desc: 'Pair each left item with its right partner.' },
  { id: 'categorize', group: 'interactive', en: 'Categorize / Sorting Bucket', idn: 'Kelompokkan', grading: 'auto', desc: 'Move each item into the right category.' },
  { id: 'hotspot', group: 'interactive', en: 'Hotspot', idn: 'Klik Pada Gambar', grading: 'auto', desc: 'Click the right areas on an image. You draw the answer zones.' },
  { id: 'spot', group: 'interactive', en: 'Spot The Mistake', idn: 'Temukan Kesalahan', grading: 'auto', desc: 'Click the wrong sentences in a text. Wrong marks reduce the score.' },
  { id: 'fill_blank', group: 'interactive', en: 'Fill In The Blank (Dropdown)', idn: 'Isi Titik-Titik', grading: 'auto', desc: 'A sentence with dropdown blanks. 1 point per blank.' },
  { id: 'slider', group: 'interactive', en: 'Slider / Estimation', idn: 'Estimasi Angka', grading: 'auto', desc: 'Pick a number on a slider. Correct within the tolerance.' },
  { id: 'ranking', group: 'interactive', en: 'Ranking', idn: 'Ranking Prioritas', grading: 'auto', desc: 'Rank by priority. The closer to the ideal position, the more points.' },
  { id: 'branching', group: 'scenario', en: 'Branching Scenario', idn: 'Skenario Bercabang', grading: 'auto', desc: 'A story where each choice leads to a different situation. Score = points on the path taken.' },
  { id: 'sjt', group: 'scenario', en: 'Situational Judgment (SJT)', idn: 'Penilaian Situasi', grading: 'auto', desc: 'One case, weighted responses. Pick the most and least effective.' },
  { id: 'video', group: 'scenario', en: 'Video Checkpoint', idn: 'Video Dengan Pertanyaan', grading: 'auto', desc: 'A YouTube video that pauses at set times to ask a question.' },
  { id: 'chat', group: 'scenario', en: 'Chat Simulation', idn: 'Simulasi Chat', grading: 'auto', desc: 'A chat conversation. Each reply has points and a reaction.' },
  { id: 'timed', group: 'game', en: 'Timed / Rapid Fire', idn: 'Rapid Fire', grading: 'auto', desc: 'Quick questions with a timer each. Faster = bonus game points.' },
  { id: 'escape', group: 'game', en: 'Escape Room', idn: 'Escape Room', grading: 'auto', desc: 'Each correct answer opens a lock and reveals one code digit.' },
  { id: 'jeopardy', group: 'game', en: 'Jeopardy Board', idn: 'Papan Jeopardy', grading: 'auto', desc: 'Category × points board. Trainees pick cells; all cells must be opened.' },
  { id: 'streak', group: 'game', en: 'Streak & Lives', idn: 'Streak & Nyawa', grading: 'auto', desc: 'Limited lives, streak multiplier. Unanswered questions after game over count as wrong.' },
  { id: 'short_answer', group: 'manual', en: 'Short Answer (Keyword)', idn: 'Jawaban Singkat', grading: 'auto', desc: 'Free text graded by keyword groups (synonyms). 1 point per group found.' },
  { id: 'free_text', group: 'manual', en: 'Essay', idn: 'Esai', grading: 'manual', desc: 'Free text. Not included in the automatic score.' },
  { id: 'file_upload', group: 'manual', en: 'Upload Evidence / Photo', idn: 'Upload Bukti / Foto', grading: 'manual', desc: 'Trainee uploads a file; trainer grades with a rubric checklist.' },
  { id: 'likert', group: 'manual', en: 'Scale 1-4', idn: 'Skala 1-4', grading: 'none', desc: 'Opinion / self-assessment. Not scored.' },
];
// Post Assignment: bukan tipe soal di picker, tapi pengganti post-test (disimpan di modules.assignment)
export const ASSIGNMENT = { id: 'assignment', group: 'manual', en: 'Post Assignment', idn: 'Tugas', grading: 'manual', desc: 'A task the trainee works on and submits; graded by the trainer.' };
export const TYPE = Object.fromEntries([...TYPES, ASSIGNMENT].map(t => [t.id, t]));
export const typeLabel = (id, lang = 'en') => (TYPE[id] ? (lang === 'id' ? TYPE[id].idn : TYPE[id].en) : id);
const GAME = new Set(['timed', 'escape', 'jeopardy', 'streak']);

/* ---------- util ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const shuffleNot = a => { if (a.length < 2) return [...a]; let b; let n = 0; do { b = shuffle(a); n++; } while (b.join('\u0001') === a.join('\u0001') && n < 12); return b; };
const rid = () => Math.random().toString(36).slice(2, 8);
const num = (v, d = 0) => (v === '' || v == null || isNaN(Number(v)) ? d : Number(v));
const item = (q = '', o = ['', ''], a = 0) => ({ q, o, a });

/* ---------- data default per tipe ---------- */
export function blank(tipe) {
  const b = { tipe, pertanyaan: '', bobot: 1, data: {} };
  const D = {
    multiple_choice: () => { b.pilihan = ['Option 1', 'Option 2']; b.jawabanBenar = ''; },
    multi_answer: () => { b.data = { options: [{ text: '', ok: true }, { text: '', ok: false }, { text: '', ok: false }] }; },
    true_false: () => { b.data = { answer: true }; },
    ordering: () => { b.data = { items: ['', '', ''] }; },
    ranking: () => { b.data = { items: ['', '', ''] }; },
    matching: () => { b.data = { pairs: [{ left: '', right: '' }, { left: '', right: '' }, { left: '', right: '' }] }; },
    categorize: () => { b.data = { categories: ['Category A', 'Category B'], items: [{ text: '', category: 'Category A' }, { text: '', category: 'Category B' }] }; },
    hotspot: () => { b.data = { image: '', zones: [], extraClicks: 2 }; },
    spot: () => { b.data = { title: '', segments: [] }; },
    fill_blank: () => { b.data = { text: '' }; },
    slider: () => { b.data = { min: 0, max: 100, step: 1, unit: '', answer: 50, tolerance: 0 }; },
    branching: () => { const s = rid(), e = rid(); b.data = { nodes: [
      { id: s, who: 'Situation', text: '', end: '', choices: [{ text: '', points: 1, next: e }, { text: '', points: 0, next: e }] },
      { id: e, who: 'Result', text: '', end: 'good', choices: [] }] }; },
    sjt: () => { b.data = { case: '', options: [{ text: '', score: 3 }, { text: '', score: 2 }, { text: '', score: 1 }, { text: '', score: 0 }] }; },
    video: () => { b.data = { url: '', checkpoints: [{ time: 10, ...item() }] }; },
    chat: () => { b.data = { persona: 'Customer', turns: [{ cust: '', opts: [{ text: '', pts: 2, react: '' }, { text: '', pts: 0, react: '' }] }] }; },
    timed: () => { b.data = { seconds: 10, items: [item(), item(), item()] }; },
    escape: () => { b.data = { items: [item(), item(), item()] }; },
    jeopardy: () => { b.data = { categories: ['Topic 1', 'Topic 2'], values: [100, 200], cells: [] }; syncJeopardy(b); },
    streak: () => { b.data = { lives: 3, items: [item(), item(), item(), item(), item()] }; },
    short_answer: () => { b.data = { groups: [{ label: '', any: '' }] }; },
    free_text: () => {},
    file_upload: () => { b.data = { rubric: [] }; },
    likert: () => {},
    assignment: () => { b.data = { lampiran: [], format: { file: true, link: false, text: false }, rubric: [] }; },
  };
  (D[tipe] || (() => {}))();
  return b;
}
function syncJeopardy(q) {
  const d = q.data; const old = d.cells || []; const cells = [];
  d.categories.forEach((_, c) => d.values.forEach((__, v) => { cells.push(old.find(x => x.c === c && x.v === v) || { c, v, ...item() }); }));
  d.cells = cells;
}
/** normalisasi data lama/kurang lengkap supaya renderer & editor aman */
export function norm(q) {
  if (!q.data || typeof q.data !== 'object') q.data = {};
  const b = blank(q.tipe);
  for (const k of Object.keys(b.data)) if (q.data[k] === undefined) q.data[k] = b.data[k];
  if (q.tipe === 'multiple_choice' && !Array.isArray(q.pilihan)) { q.pilihan = b.pilihan; q.jawabanBenar = ''; }
  if (q.bobot == null || q.bobot === '') q.bobot = 1;
  return q;
}

/* ---------- penilaian ---------- */
const mcOk = (it, a) => a != null && Number(a) === Number(it.a);
const G = {
  multiple_choice: (q, a) => [a != null && a === q.jawabanBenar ? 1 : 0, 1],
  multi_answer: (q, a) => { const o = q.data.options || []; const sel = new Set(Array.isArray(a) ? a : []); const okN = o.filter(x => x.ok).length;
    let c = 0, w = 0; o.forEach((x, i) => { if (sel.has(i)) x.ok ? c++ : w++; }); return [Math.max(0, c - w), okN || 1]; },
  true_false: (q, a) => [a === !!q.data.answer ? 1 : 0, 1],
  ordering: (q, a) => { const it = q.data.items || []; let s = 0; (a || []).forEach((x, i) => { if (x === it[i]) s++; }); return [s, it.length]; },
  ranking: (q, a) => { const it = q.data.items || []; const n = it.length; let s = 0; (a || []).forEach((x, i) => { const c = it.indexOf(x); if (c >= 0) s += Math.max(0, n - 1 - Math.abs(i - c)); }); return [s, n * (n - 1) || 1]; },
  matching: (q, a) => { const p = q.data.pairs || []; let s = 0; p.forEach((x, i) => { if ((a || [])[i] === x.right) s++; }); return [s, p.length]; },
  categorize: (q, a) => { const it = q.data.items || []; let s = 0; it.forEach((x, i) => { if ((a || [])[i] === x.category) s++; }); return [s, it.length]; },
  hotspot: (q, a) => [new Set((a && a.found) || []).size, (q.data.zones || []).length],
  spot: (q, a) => { const sg = q.data.segments || []; const m = new Set(Array.isArray(a) ? a : []); let c = 0, w = 0; sg.forEach((x, i) => { if (m.has(i)) x.err ? c++ : w++; }); return [Math.max(0, c - w), sg.filter(x => x.err).length || 1]; },
  fill_blank: (q, a) => { const bl = parseBlanks(q.data.text).blanks; let s = 0; bl.forEach((b, i) => { if ((a || [])[i] === b.answer) s++; }); return [s, bl.length]; },
  slider: (q, a) => [a != null && Math.abs(Number(a) - num(q.data.answer)) <= num(q.data.tolerance) ? 1 : 0, 1],
  branching: (q, a) => [num(a && a.pts), maxPath(q.data.nodes || []) || 1],
  sjt: (q, a) => { const o = q.data.options || []; const mx = Math.max(0, ...o.map(x => num(x.score))); if (!a || a.best == null || a.worst == null || a.best === a.worst) return [0, 2 * mx || 1];
    return [num(o[a.best]?.score) + (mx - num(o[a.worst]?.score)), 2 * mx || 1]; },
  video: (q, a) => { const cp = q.data.checkpoints || []; let s = 0; cp.forEach((x, i) => { if (mcOk(x, (a && a.picks || [])[i])) s++; }); return [s, cp.length]; },
  chat: (q, a) => { const t = q.data.turns || []; let s = 0, m = 0; t.forEach((x, i) => { m += Math.max(0, ...x.opts.map(o => num(o.pts))); const k = (a && a.picks || [])[i]; if (k != null && x.opts[k]) s += num(x.opts[k].pts); }); return [s, m || 1]; },
  timed: (q, a) => { const it = q.data.items || []; let s = 0; it.forEach((x, i) => { if (mcOk(x, (a && a.picks || [])[i])) s++; }); return [s, it.length]; },
  streak: (q, a) => { const it = q.data.items || []; let s = 0; it.forEach((x, i) => { if (mcOk(x, (a && a.picks || [])[i])) s++; }); return [s, it.length]; },
  escape: (q, a) => [((a && a.first) || []).filter(Boolean).length, (q.data.items || []).length],
  jeopardy: (q, a) => { const d = q.data; let s = 0, m = 0; (d.cells || []).forEach((x, i) => { const v = num(d.values[x.v]); m += v; if ((a && a.st || [])[i] === 'r') s += v; }); return [s, m || 1]; },
  short_answer: (q, a) => { const g = (q.data.groups || []).filter(x => x.any && String(x.any).trim()); const t = String(a || '').toLowerCase();
    return [g.filter(x => kw(x.any).some(k => t.includes(k))).length, g.length || 1]; },
};
const kw = s => String(s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
export function maxPath(nodes) {
  const by = Object.fromEntries(nodes.map(n => [n.id, n])); const memo = {};
  const f = (id, seen) => { const n = by[id]; if (!n || n.end || !(n.choices || []).length || seen.has(id)) return 0; if (memo[id] != null) return memo[id];
    const s2 = new Set(seen); s2.add(id); const v = Math.max(...n.choices.map(c => num(c.points) + f(c.next, s2))); memo[id] = v; return v; };
  return nodes.length ? f(nodes[0].id, new Set()) : 0;
}
export function parseBlanks(text) {
  const blanks = []; const parts = []; let last = 0; const re = /\[([^\]]+)\]/g; let m; const t = String(text || '');
  while ((m = re.exec(t))) { parts.push(t.slice(last, m.index)); const opts = m[1].split('|').map(x => x.trim()).filter(Boolean); blanks.push({ options: opts, answer: opts[0] || '' }); parts.push(null); last = m.index + m[0].length; }
  parts.push(t.slice(last)); return { parts, blanks };
}
/** [skor, maks] atau null kalau soal ini tidak dinilai otomatis */
export function grade(q, a) { const g = G[q.tipe]; if (!g || TYPE[q.tipe]?.grading !== 'auto') return null; norm(q); const [s, m] = g(q, a); return [s, m]; }
/** Nilai satu attempt: akurasi berbobot 0–100 (null kalau tidak ada soal otomatis) + poin game */
export function scoreAttempt(questions, answers) {
  let sum = 0, w = 0, game = 0, anyGame = false; const results = [];
  questions.forEach((q, i) => {
    const a = answers[i]; const r = grade(q, a);
    if (GAME.has(q.tipe)) { anyGame = true; game += num(a && a.pts); }
    if (!r) { results.push(null); return; }
    const bw = Math.max(0, num(q.bobot, 1)); sum += (r[1] ? r[0] / r[1] : 0) * bw; w += bw; results.push({ s: r[0], m: r[1] });
  });
  return { score: w ? Math.round((sum / w) * 100) : null, gameScore: anyGame ? game : null, results };
}
/** apakah soal sudah dijawab/diselesaikan (untuk validasi sebelum kirim) */
export function isComplete(q, a) {
  const d = q.data || {};
  switch (q.tipe) {
    case 'multi_answer': case 'spot': return Array.isArray(a) && a.length > 0;
    case 'matching': return Array.isArray(a) && (d.pairs || []).every((_, i) => a[i]);
    case 'categorize': return Array.isArray(a) && (d.items || []).every((_, i) => a[i]);
    case 'fill_blank': return Array.isArray(a) && parseBlanks(d.text).blanks.every((_, i) => a[i]);
    case 'hotspot': return !!a && (a.clicks > 0);
    case 'sjt': return !!a && a.best != null && a.worst != null && a.best !== a.worst;
    case 'branching': case 'video': case 'chat': case 'timed': case 'escape': case 'jeopardy': case 'streak': return !!(a && a.done);
    case 'ordering': case 'ranking': return Array.isArray(a) && a.length > 0;
    case 'file_upload': return !!(a && a.url);
    case 'assignment': return !!a && ((a.files || []).length > 0 || !!String(a.link || '').trim() || !!String(a.text || '').trim());
    default: return a != null && String(a).trim() !== '';
  }
}

/** cek kelengkapan soal sebelum diajukan; '' kalau aman */
export function validate(q) {
  norm(q); const d = q.data; const filled = x => String(x ?? '').trim() !== '';
  const mcIt = (it) => filled(it.q) && (it.o || []).filter(filled).length >= 2 && filled((it.o || [])[it.a]);
  if (q.tipe === 'assignment') return !filled(q.pertanyaan) ? 'write the task instructions' : !Object.values(d.format || {}).some(Boolean) ? 'choose at least one submission format' : '';
  if (!filled(q.pertanyaan) && !['branching', 'sjt', 'chat'].includes(q.tipe)) return 'question text is empty';
  switch (q.tipe) {
    case 'multiple_choice': return (q.pilihan || []).filter(filled).length < 2 ? 'needs at least 2 options' : !filled(q.jawabanBenar) ? 'no correct answer selected' : '';
    case 'multi_answer': return d.options.filter(o => filled(o.text)).length < 2 ? 'needs at least 2 options' : !d.options.some(o => o.ok && filled(o.text)) ? 'tick at least one correct option' : '';
    case 'ordering': case 'ranking': return d.items.filter(filled).length < 2 ? 'needs at least 2 items' : '';
    case 'matching': return d.pairs.filter(p => filled(p.left) && filled(p.right)).length < 2 ? 'needs at least 2 complete pairs' : '';
    case 'categorize': return d.items.filter(x => filled(x.text)).length < 2 ? 'needs at least 2 items' : '';
    case 'hotspot': return !filled(d.image) ? 'no image' : !d.zones.length ? 'draw at least one answer zone' : '';
    case 'spot': return !d.segments.some(x => x.err) ? 'mark at least one sentence as a mistake' : '';
    case 'fill_blank': return !parseBlanks(d.text).blanks.length ? 'add at least one [blank]' : '';
    case 'slider': return num(d.max) <= num(d.min) ? 'max must be greater than min' : '';
    case 'sjt': return d.options.filter(o => filled(o.text)).length < 3 ? 'needs at least 3 responses' : '';
    case 'branching': return !d.nodes.length || !(d.nodes[0].choices || []).length ? 'the first scene needs choices' : !maxPath(d.nodes) ? 'give points to at least one choice' : '';
    case 'video': return !ytId(d.url) ? 'YouTube link is not valid' : !d.checkpoints.length || !d.checkpoints.every(mcIt) ? 'complete every checkpoint question' : '';
    case 'chat': return !d.turns.length || !d.turns.every(t => filled(t.cust) && t.opts.filter(o => filled(o.text)).length >= 2) ? 'each turn needs a message and 2 reply options' : '';
    case 'timed': case 'escape': case 'streak': return !d.items.length || !d.items.every(mcIt) ? 'complete every question (text, 2 options, correct answer)' : '';
    case 'jeopardy': return !d.cells.every(mcIt) ? 'complete every cell question' : '';
    case 'short_answer': return !d.groups.some(g => kw(g.any).length) ? 'add accepted words to at least one group' : '';
    default: return '';
  }
}

/* ---------- ringkasan (pratinjau approval) ---------- */
export function summary(q) {
  norm(q); const d = q.data; const li = arr => `<ul class="qz-sum">${arr.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const ok = s => `<b class="qz-ok">✓ ${esc(s)}</b>`; const mc = it => `${esc(it.q)} — ${(it.o || []).map((o, k) => Number(it.a) === k ? ok(o) : esc(o)).join(' · ')}`;
  switch (q.tipe) {
    case 'multiple_choice': return li((q.pilihan || []).map(o => o === q.jawabanBenar ? ok(o) : esc(o)));
    case 'multi_answer': return li(d.options.map(o => o.ok ? ok(o.text) : esc(o.text)));
    case 'true_false': return `Answer: <b>${d.answer ? 'True' : 'False'}</b>`;
    case 'ordering': case 'ranking': return `<ol class="qz-sum">${d.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    case 'matching': return li(d.pairs.map(p => `${esc(p.left)} → ${esc(p.right)}`));
    case 'categorize': return li(d.items.map(x => `${esc(x.text)} → <b>${esc(x.category)}</b>`));
    case 'hotspot': return `${d.image ? `<img src="${esc(d.image)}" style="max-width:240px;border-radius:8px;display:block;margin-bottom:6px">` : ''}${d.zones.length} zone(s): ${d.zones.map(z => esc(z.label || '-')).join(', ')}`;
    case 'spot': return li(d.segments.map(s => s.err ? `<b class="qz-no">✗ ${esc(s.text)}</b>` : esc(s.text)));
    case 'fill_blank': { const p = parseBlanks(d.text); let k = 0; return p.parts.map(x => x === null ? ok(p.blanks[k++].answer) : esc(x)).join(''); }
    case 'slider': return `Answer: <b>${esc(d.answer)} ${esc(d.unit)}</b> (±${esc(d.tolerance)}, range ${esc(d.min)}–${esc(d.max)})`;
    case 'branching': return `${d.nodes.length} scene(s), best path ${maxPath(d.nodes)} pts`;
    case 'sjt': return `${esc(d.case)}${li(d.options.map(o => `${esc(o.text)} <small>(weight ${esc(o.score)})</small>`))}`;
    case 'video': return `${esc(d.url)}${li(d.checkpoints.map(c => `${esc(c.time)}s: ${mc(c)}`))}`;
    case 'chat': return `${d.turns.length} turn(s) with ${esc(d.persona)}`;
    case 'timed': case 'escape': case 'streak': return li(d.items.map(mc));
    case 'jeopardy': return li(d.cells.map(c => `${esc(d.categories[c.c])} · ${esc(d.values[c.v])}: ${mc(c)}`));
    case 'short_answer': return li(d.groups.map(g => `${esc(g.label)}: <small>${esc(g.any)}</small>`));
    case 'assignment': return `<div style="white-space:pre-wrap;margin-bottom:6px">${esc(q.pertanyaan)}</div>${d.lampiran.length ? `Attachments: ${d.lampiran.map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nama)}</a>`).join(', ')}<br>` : ''}Submit as: ${Object.entries(d.format).filter(([, v]) => v).map(([k]) => ({ file: 'file', link: 'link', text: 'text' }[k])).join(', ')}${d.rubric.length ? li(d.rubric.map(r => `${esc(r.item)} <small>(${esc(r.points)} pts)</small>`)) : ''}`;
    case 'file_upload': return d.rubric.length ? li(d.rubric.map(r => `${esc(r.item)} <small>(${esc(r.points)} pts)</small>`)) : 'Manual grading';
    default: return '';
  }
}

/* =================================================================== */
/* EDITOR (bahasa Inggris — untuk pembuat modul)                        */
/* =================================================================== */
const getP = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
function setP(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((x, k) => x[k], o); t[last] = v; }
const I = (p, v, ph = '', cls = '', extra = '') => `<input type="text" class="${cls}" data-p="${p}" value="${esc(v)}" placeholder="${esc(ph)}" ${extra}>`;
const N = (p, v, ph = '', w = 90, extra = '') => `<input type="number" data-num data-p="${p}" value="${esc(v)}" placeholder="${esc(ph)}" style="width:${w}px;flex:0 0 ${w}px" ${extra}>`;
const TA = (p, v, ph = '', rows = 2) => `<textarea data-p="${p}" rows="${rows}" placeholder="${esc(ph)}">${esc(v)}</textarea>`;
const X = (p, ix) => `<button type="button" class="qz-x" data-act="del" data-p="${p}" data-ix="${ix}" title="Remove">✕</button>`;
const UD = (p, ix) => `<button type="button" class="qz-mv" data-act="up" data-p="${p}" data-ix="${ix}" title="Move up">▲</button><button type="button" class="qz-mv" data-act="dn" data-p="${p}" data-ix="${ix}" title="Move down">▼</button>`;
const ADD = (p, tpl, label) => `<button type="button" class="qz-add" data-act="add" data-p="${p}" data-tpl='${esc(JSON.stringify(tpl))}'>+ ${label}</button>`;
const H = t => `<div class="qz-eh">${t}</div>`;
const HINT = t => `<p class="qz-hint">${t}</p>`;
function mcItemEd(p, it, n) {
  return `<div class="qz-sub"><div class="qz-row"><span class="qz-n">${n}</span>${I(p + '.q', it.q, 'Question')}${X(p.replace(/\.\d+$/, ''), p.split('.').pop())}</div>
  ${(it.o || []).map((o, k) => `<div class="qz-row qz-ind"><input type="radio" data-act="set" data-p="${p}.a" data-v="${k}" ${Number(it.a) === k ? 'checked' : ''} title="Correct answer">${I(`${p}.o.${k}`, o, `Option ${k + 1}`)}${(it.o || []).length > 2 ? X(p + '.o', k) : ''}</div>`).join('')}
  <div class="qz-ind">${ADD(p + '.o', '', 'Option')}</div></div>`;
}
const ED = {
  multiple_choice: q => `${H('Options — select the correct one')}${(q.pilihan || []).map((o, k) => `<div class="qz-row"><input type="radio" data-act="setmc" data-v="${k}" ${q.jawabanBenar !== '' && o === q.jawabanBenar ? 'checked' : ''}>${I('pilihan.' + k, o, 'Option ' + (k + 1))}${X('pilihan', k)}</div>`).join('')}${ADD('pilihan', '', 'Option')}`,
  multi_answer: q => `${H('Options — tick every correct one')}${q.data.options.map((o, k) => `<div class="qz-row"><input type="checkbox" data-p="data.options.${k}.ok" ${o.ok ? 'checked' : ''} title="Correct">${I(`data.options.${k}.text`, o.text, 'Option ' + (k + 1))}${X('data.options', k)}</div>`).join('')}${ADD('data.options', { text: '', ok: false }, 'Option')}`,
  true_false: q => `${H('Correct answer')}<div class="qz-row"><label class="qz-pill"><input type="radio" data-act="set" data-p="data.answer" data-v="true" ${q.data.answer ? 'checked' : ''}> True</label><label class="qz-pill"><input type="radio" data-act="set" data-p="data.answer" data-v="false" ${!q.data.answer ? 'checked' : ''}> False</label></div>`,
  ordering: q => `${H('Steps in the CORRECT order (shuffled for trainees)')}${q.data.items.map((x, k) => `<div class="qz-row"><span class="qz-n">${k + 1}</span>${I('data.items.' + k, x, 'Step ' + (k + 1))}${UD('data.items', k)}${X('data.items', k)}</div>`).join('')}${ADD('data.items', '', 'Step')}`,
  ranking: q => `${H('Items from MOST to LEAST important (shuffled for trainees)')}${q.data.items.map((x, k) => `<div class="qz-row"><span class="qz-n">${k + 1}</span>${I('data.items.' + k, x, 'Item ' + (k + 1))}${UD('data.items', k)}${X('data.items', k)}</div>`).join('')}${ADD('data.items', '', 'Item')}${HINT('Points per item = (n−1) − distance from the ideal position.')}`,
  matching: q => `${H('Pairs (right side is shuffled for trainees)')}${q.data.pairs.map((x, k) => `<div class="qz-row">${I(`data.pairs.${k}.left`, x.left, 'Left')}<span>→</span>${I(`data.pairs.${k}.right`, x.right, 'Right')}${X('data.pairs', k)}</div>`).join('')}${ADD('data.pairs', { left: '', right: '' }, 'Pair')}`,
  categorize: q => `${H('Categories')}${q.data.categories.map((c, k) => `<div class="qz-row">${I('data.categories.' + k, c, 'Category ' + (k + 1))}${q.data.categories.length > 2 ? X('data.categories', k) : ''}</div>`).join('')}${ADD('data.categories', 'New category', 'Category')}
    ${H('Items and their correct category')}${q.data.items.map((x, k) => `<div class="qz-row">${I(`data.items.${k}.text`, x.text, 'Item')}<select data-p="data.items.${k}.category">${q.data.categories.map(c => `<option ${c === x.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>${X('data.items', k)}</div>`).join('')}${ADD('data.items', { text: '', category: q.data.categories[0] || '' }, 'Item')}`,
  hotspot: q => `${H('Image')}<div class="qz-row">${I('data.image', q.data.image, 'Image URL, or upload →', '', 'data-redraw')}<label class="qz-add qz-up">Upload image<input type="file" accept="image/*" data-upload="data.image" hidden></label></div>
    ${q.data.image ? `${HINT('Drag on the image to draw an answer zone.')}<div class="qz-hsed"><img src="${esc(q.data.image)}" draggable="false"><div class="qz-zl">${q.data.zones.map((z, k) => `<div class="qz-zone" style="left:${z.x}%;top:${z.y}%;width:${z.w}%;height:${z.h}%"><span>${k + 1}</span></div>`).join('')}</div></div>` : HINT('Add an image first.')}
    ${q.data.zones.map((z, k) => `<div class="qz-row"><span class="qz-n">${k + 1}</span>${I(`data.zones.${k}.label`, z.label, 'Zone label (shown after answering)')}${X('data.zones', k)}</div>`).join('')}
    <div class="qz-row"><span class="qz-lbl">Extra clicks allowed beyond the number of zones</span>${N('data.extraClicks', q.data.extraClicks, '2', 70)}</div>`,
  spot: q => `${H('Document title (optional)')}${I('data.title', q.data.title, 'e.g. SOP Pickup')}
    ${H('Sentences — tick the ones that contain a mistake')}${q.data.segments.map((s, k) => `<div class="qz-row"><label class="qz-pill ${s.err ? 'qz-pill-no' : ''}"><input type="checkbox" data-p="data.segments.${k}.err" data-redraw ${s.err ? 'checked' : ''}> Mistake</label>${I(`data.segments.${k}.text`, s.text, 'Sentence')}${X('data.segments', k)}</div>`).join('')}
    ${ADD('data.segments', { text: '', err: false }, 'Sentence')}
    <details class="qz-det"><summary>Paste a whole text and split it into sentences</summary><textarea class="qz-paste" rows="3" placeholder="Paste the full text here"></textarea><button type="button" class="qz-add" data-act="split">Split into sentences</button></details>`,
  fill_blank: q => { const p = parseBlanks(q.data.text); let k = 0;
    return `${H('Sentence — write each blank as [correct|wrong 1|wrong 2]')}${TA('data.text', q.data.text, 'If the recipient is not there, the courier must [call|leave the parcel with|ignore] the recipient first.', 3)}
    <div class="qz-prev">${p.blanks.length ? p.parts.map(x => x === null ? `<span class="qz-blank">${esc(p.blanks[k++].answer)}</span>` : esc(x)).join('') : '<span class="qz-hint">Preview shows here once you add a [blank].</span>'}</div>`; },
  slider: q => `${H('Range and answer')}<div class="qz-grid">
    <label>Min ${N('data.min', q.data.min)}</label><label>Max ${N('data.max', q.data.max)}</label><label>Step ${N('data.step', q.data.step)}</label>
    <label>Unit ${I('data.unit', q.data.unit, 'e.g. hours')}</label><label>Correct answer ${N('data.answer', q.data.answer)}</label><label>Tolerance ± ${N('data.tolerance', q.data.tolerance)}</label></div>`,
  sjt: q => `${H('Case')}${TA('data.case', q.data.case, 'Describe the situation', 3)}${H('Responses with effectiveness weight (higher = more effective)')}
    ${q.data.options.map((o, k) => `<div class="qz-row">${I(`data.options.${k}.text`, o.text, 'Response ' + (k + 1))}${N(`data.options.${k}.score`, o.score, 'Weight', 80)}${X('data.options', k)}</div>`).join('')}${ADD('data.options', { text: '', score: 0 }, 'Response')}
    ${HINT('Score = weight of "most effective" pick + (max weight − weight of "least effective" pick).')}`,
  branching: q => { const nodes = q.data.nodes; const opt = (sel) => nodes.map((n, k) => `<option value="${n.id}" ${n.id === sel ? 'selected' : ''}>#${k + 1} ${esc(n.who || '')}${n.end ? ' (end)' : ''}</option>`).join('');
    return `${HINT(`Scene #1 is the start. Choices point to the next scene; an end scene finishes the story. Best path = <b class="qz-best">${maxPath(nodes)}</b> points.`)}
    ${nodes.map((n, k) => `<div class="qz-sub"><div class="qz-row"><span class="qz-n">#${k + 1}</span>${I(`data.nodes.${k}.who`, n.who, 'Scene title')}
      <select data-p="data.nodes.${k}.end" data-redraw><option value="" ${!n.end ? 'selected' : ''}>Scene with choices</option><option value="good" ${n.end === 'good' ? 'selected' : ''}>End — good</option><option value="bad" ${n.end === 'bad' ? 'selected' : ''}>End — bad</option></select>${k ? X('data.nodes', k) : ''}</div>
      ${TA(`data.nodes.${k}.text`, n.text, 'What happens in this scene', 2)}
      ${n.end ? '' : `${(n.choices || []).map((c, j) => `<div class="qz-row qz-ind"><span class="qz-lbl">→</span>${I(`data.nodes.${k}.choices.${j}.text`, c.text, 'Choice')}${N(`data.nodes.${k}.choices.${j}.points`, c.points, 'Pts', 64)}<select data-p="data.nodes.${k}.choices.${j}.next" data-redraw>${opt(c.next)}</select>${X(`data.nodes.${k}.choices`, j)}</div>`).join('')}
      <div class="qz-ind">${ADD(`data.nodes.${k}.choices`, { text: '', points: 0, next: nodes[nodes.length - 1].id }, 'Choice')}</div>`}</div>`).join('')}
    <button type="button" class="qz-add" data-act="addnode">+ Scene</button>`; },
  video: q => `${H('YouTube video')}${I('data.url', q.data.url, 'https://www.youtube.com/watch?v=…')}
    ${H('Checkpoints — the video pauses at this second and asks the question')}${q.data.checkpoints.map((c, k) => `<div class="qz-sub"><div class="qz-row"><span class="qz-lbl">At second</span>${N(`data.checkpoints.${k}.time`, c.time, 'sec', 80)}</div>${mcItemEd(`data.checkpoints.${k}`, c, k + 1)}</div>`).join('')}
    ${ADD('data.checkpoints', { time: 0, ...item() }, 'Checkpoint')}`,
  chat: q => `${H('Chat partner name')}${I('data.persona', q.data.persona, 'e.g. Ibu Rina (Customer)')}
    ${q.data.turns.map((t, k) => `<div class="qz-sub"><div class="qz-row"><span class="qz-n">${k + 1}</span>${I(`data.turns.${k}.cust`, t.cust, 'Message from the chat partner')}${X('data.turns', k)}</div>
      ${t.opts.map((o, j) => `<div class="qz-row qz-ind">${I(`data.turns.${k}.opts.${j}.text`, o.text, 'Reply option')}${N(`data.turns.${k}.opts.${j}.pts`, o.pts, 'Pts', 64)}${I(`data.turns.${k}.opts.${j}.react`, o.react, 'Their reaction (optional)')}${X(`data.turns.${k}.opts`, j)}</div>`).join('')}
      <div class="qz-ind">${ADD(`data.turns.${k}.opts`, { text: '', pts: 0, react: '' }, 'Reply option')}</div></div>`).join('')}
    ${ADD('data.turns', { cust: '', opts: [{ text: '', pts: 2, react: '' }, { text: '', pts: 0, react: '' }] }, 'Turn')}`,
  timed: q => `<div class="qz-row"><span class="qz-lbl">Seconds per question</span>${N('data.seconds', q.data.seconds, '10', 80)}</div>${H('Questions (select the correct option)')}${q.data.items.map((it, k) => mcItemEd('data.items.' + k, it, k + 1)).join('')}${ADD('data.items', item(), 'Question')}`,
  escape: q => `${HINT('Each correct answer opens a lock and reveals a code digit; the trainee enters the code to escape. Score = questions answered right on the first try.')}${q.data.items.map((it, k) => mcItemEd('data.items.' + k, it, '🔒' + (k + 1))).join('')}${ADD('data.items', item(), 'Lock')}`,
  streak: q => `<div class="qz-row"><span class="qz-lbl">Lives</span>${N('data.lives', q.data.lives, '3', 70)}</div>${q.data.items.map((it, k) => mcItemEd('data.items.' + k, it, k + 1)).join('')}${ADD('data.items', item(), 'Question')}`,
  jeopardy: q => { const d = q.data;
    return `${H('Categories (columns)')}${d.categories.map((c, k) => `<div class="qz-row">${I('data.categories.' + k, c, 'Category')}${d.categories.length > 1 ? `<button type="button" class="qz-x" data-act="jdel" data-k="c" data-ix="${k}">✕</button>` : ''}</div>`).join('')}<button type="button" class="qz-add" data-act="jadd" data-k="c">+ Category</button>
    ${H('Point values (rows)')}<div class="qz-row">${d.values.map((v, k) => `${N('data.values.' + k, v, 'Pts', 80)}${d.values.length > 1 ? `<button type="button" class="qz-x" data-act="jdel" data-k="v" data-ix="${k}">✕</button>` : ''}`).join('')}<button type="button" class="qz-add" data-act="jadd" data-k="v">+ Value</button></div>
    ${H('Questions per cell')}${d.cells.map((c, k) => mcItemEd('data.cells.' + k, c, `<span class="qz-jl">${esc(d.categories[c.c])} · ${esc(d.values[c.v])}</span>`).replace(/<button type="button" class="qz-x" data-act="del" data-p="data.cells"[^>]*>✕<\/button>/, '')).join('')}`; },
  short_answer: q => `${H('Keyword groups — 1 point per group found in the answer')}${q.data.groups.map((g, k) => `<div class="qz-row">${I(`data.groups.${k}.label`, g.label, 'What should be mentioned')}${I(`data.groups.${k}.any`, g.any, 'Accepted words, comma separated: call, phone, contact')}${X('data.groups', k)}</div>`).join('')}${ADD('data.groups', { label: '', any: '' }, 'Group')}`,
  free_text: () => HINT('Trainees write a free answer. Not included in the automatic score.'),
  file_upload: q => `${HINT('Trainees upload a file/photo; you grade it under Grade Submissions.')}${H('Rubric checklist (optional)')}${q.data.rubric.map((r, k) => `<div class="qz-row">${I(`data.rubric.${k}.item`, r.item, 'Criterion')}${N(`data.rubric.${k}.points`, r.points, 'Pts', 70)}${X('data.rubric', k)}</div>`).join('')}${ADD('data.rubric', { item: '', points: 1 }, 'Criterion')}`,
  likert: () => HINT('Trainees pick 1–4. Not scored.'),
  assignment: q => { const f = q.data.format;
    return `${H('Task instructions')}${TA('pertanyaan', q.pertanyaan, 'Describe the task: what to do, the expected output, the deadline, etc.', 5)}
    ${H('Attachments for the trainee (template, brief, reference) — optional')}
    ${q.data.lampiran.map((a, k) => `<div class="qz-row"><span class="qz-tx">📎 <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.nama)}</a></span>${X('data.lampiran', k)}</div>`).join('')}
    <label class="qz-add qz-up">Upload attachment<input type="file" data-uploadpush="data.lampiran" hidden></label>
    ${H('Trainee submits as')}<div class="qz-row">
      <label class="qz-pill"><input type="checkbox" data-p="data.format.file" ${f.file ? 'checked' : ''}> File upload</label>
      <label class="qz-pill"><input type="checkbox" data-p="data.format.link" ${f.link ? 'checked' : ''}> Link</label>
      <label class="qz-pill"><input type="checkbox" data-p="data.format.text" ${f.text ? 'checked' : ''}> Text answer</label></div>
    ${HINT('Trainees can fill any of the chosen formats; at least one is required.')}
    ${H('Rubric checklist for grading (optional)')}${q.data.rubric.map((r, k) => `<div class="qz-row">${I(`data.rubric.${k}.item`, r.item, 'Criterion')}${N(`data.rubric.${k}.points`, r.points, 'Pts', 70)}${X('data.rubric', k)}</div>`).join('')}${ADD('data.rubric', { item: '', points: 1 }, 'Criterion')}
    ${HINT('The trainer grades it under Grade Submissions (0–100). That grade becomes the module score.')}`; },
};

/* perbarui label turunan tanpa render ulang (supaya fokus/klik tidak hilang) */
function refresh(root, q) {
  const d = q.data;
  if (q.tipe === 'categorize') root.querySelectorAll('select[data-p$=".category"]').forEach((s, k) => { const cur = d.items[k]?.category; s.innerHTML = d.categories.map(c => `<option ${c === cur ? 'selected' : ''}>${esc(c)}</option>`).join(''); });
  if (q.tipe === 'branching') { root.querySelectorAll('select[data-p$=".next"]').forEach(s => { [...s.options].forEach(o => { const k = d.nodes.findIndex(n => n.id === o.value); const n = d.nodes[k]; if (n) o.textContent = `#${k + 1} ${n.who || ''}${n.end ? ' (end)' : ''}`; }); });
    const b = root.querySelector('.qz-best'); if (b) b.textContent = maxPath(d.nodes); }
  if (q.tipe === 'jeopardy') root.querySelectorAll('.qz-jl').forEach((el, k) => { const c = d.cells[k]; if (c) el.textContent = `${d.categories[c.c]} · ${d.values[c.v]}`; });
}
/** Pasang editor tipe soal di root. ctx: { uploadImage(file) → Promise<url> } */
export function mountEditor(root, q, ctx = {}) {
  norm(q);
  const draw = () => { root.innerHTML = (ED[q.tipe] || (() => ''))(q); if (q.tipe === 'hotspot') hotspotEditor(root, q, draw); };
  root.oninput = e => { const p = e.target.dataset.p; if (!p || e.target.type === 'radio') return; if (e.target.type === 'checkbox') return;
    let v = e.target.value; if (e.target.dataset.num !== undefined) v = v === '' ? '' : Number(v);
    if (q.tipe === 'multiple_choice' && p.startsWith('pilihan.')) { const old = getP(q, p); if (old === q.jawabanBenar && old !== '') q.jawabanBenar = v; }
    if (q.tipe === 'categorize' && /^data\.categories\.\d+$/.test(p)) { const old = getP(q, p); q.data.items.forEach(x => { if (x.category === old) x.category = v; }); }
    setP(q, p, v); refresh(root, q);
    if (q.tipe === 'fill_blank') { const pv = root.querySelector('.qz-prev'); if (pv) { const t = document.createElement('div'); t.innerHTML = ED.fill_blank(q); pv.replaceWith(t.querySelector('.qz-prev')); } } };
  root.onchange = async e => { const t = e.target;
    if (t.dataset.uploadpush) { const f = t.files[0]; if (!f) return; const up = ctx.uploadFile || ctx.uploadImage; if (!up) { alert('Upload is not available here.'); return; }
      t.closest('label').firstChild.textContent = 'Uploading…'; try { const url = await up(f); getP(q, t.dataset.uploadpush).push({ nama: f.name, url }); } catch (err) { alert('Upload failed: ' + err.message); } draw(); return; }
    if (t.dataset.upload) { const f = t.files[0]; if (!f) return; if (!ctx.uploadImage) { alert('Upload is not available here. Paste an image URL.'); return; }
      t.closest('label').firstChild.textContent = 'Uploading…'; try { setP(q, t.dataset.upload, await ctx.uploadImage(f)); } catch (err) { alert('Upload failed: ' + err.message); } draw(); return; }
    const p = t.dataset.p; if (!p) return;
    if (t.type === 'checkbox') setP(q, p, t.checked);
    else if (t.tagName === 'SELECT') setP(q, p, t.value);
    if (t.dataset.redraw !== undefined || (t.tagName === 'SELECT' && q.tipe !== 'categorize')) draw(); };
  root.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, p = b.dataset.p, ix = Number(b.dataset.ix);
    if (a === 'set') setP(q, p, b.dataset.v === 'true' ? true : b.dataset.v === 'false' ? false : Number(b.dataset.v));
    if (a === 'setmc') q.jawabanBenar = q.pilihan[Number(b.dataset.v)];
    if (a === 'add') { getP(q, p).push(JSON.parse(b.dataset.tpl)); }
    if (a === 'del') { const arr = getP(q, p); const [rm] = arr.splice(ix, 1); if (q.tipe === 'multiple_choice' && rm === q.jawabanBenar) q.jawabanBenar = '';
      if (/\.o$/.test(p)) { const it = getP(q, p.slice(0, -2)); if (Number(it.a) >= arr.length) it.a = 0; else if (Number(it.a) > ix) it.a = Number(it.a) - 1; }
      if (q.tipe === 'branching' && p === 'data.nodes') { const ids = new Set(q.data.nodes.map(n => n.id)); q.data.nodes.forEach(n => (n.choices || []).forEach(c => { if (!ids.has(c.next)) c.next = q.data.nodes[q.data.nodes.length - 1].id; })); } }
    if (a === 'up' || a === 'dn') { const arr = getP(q, p); const j = a === 'up' ? ix - 1 : ix + 1; if (j < 0 || j >= arr.length) return; [arr[ix], arr[j]] = [arr[j], arr[ix]]; }
    if (a === 'addnode') { q.data.nodes.push({ id: rid(), who: 'Scene ' + (q.data.nodes.length + 1), text: '', end: '', choices: [] }); }
    if (a === 'split') { const t = root.querySelector('.qz-paste').value; const parts = t.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean); q.data.segments.push(...parts.map(x => ({ text: x, err: false }))); }
    if (a === 'jadd' || a === 'jdel') { const d = q.data; const key = b.dataset.k === 'c' ? 'categories' : 'values';
      if (a === 'jadd') d[key].push(key === 'categories' ? 'Topic ' + (d.categories.length + 1) : (num(d.values[d.values.length - 1]) + 100));
      else { d[key].splice(ix, 1); const f = key === 'categories' ? 'c' : 'v'; d.cells = d.cells.filter(x => x[f] !== ix).map(x => ({ ...x, [f]: x[f] > ix ? x[f] - 1 : x[f] })); }
      syncJeopardy(q); }
    draw(); };
  draw();
  return { redraw: draw };
}
function hotspotEditor(root, q, draw) {
  const wrap = root.querySelector('.qz-hsed'); if (!wrap) return; let st = null, box = null;
  const pt = e => { const r = wrap.getBoundingClientRect(); return { x: Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y: Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) }; };
  wrap.addEventListener('pointerdown', e => { e.preventDefault(); st = pt(e); box = document.createElement('div'); box.className = 'qz-zone qz-drawing'; wrap.querySelector('.qz-zl').appendChild(box); wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', e => { if (!st) return; const p = pt(e); Object.assign(box.style, { left: Math.min(st.x, p.x) + '%', top: Math.min(st.y, p.y) + '%', width: Math.abs(p.x - st.x) + '%', height: Math.abs(p.y - st.y) + '%' }); });
  wrap.addEventListener('pointerup', e => { if (!st) return; const p = pt(e); const z = { x: +Math.min(st.x, p.x).toFixed(2), y: +Math.min(st.y, p.y).toFixed(2), w: +Math.abs(p.x - st.x).toFixed(2), h: +Math.abs(p.y - st.y).toFixed(2), label: '' };
    st = null; if (z.w > 1.5 && z.h > 1.5) q.data.zones.push(z); draw(); });
}

/* =================================================================== */
/* PENGERJAAN PESERTA (bahasa Indonesia)                                */
/* =================================================================== */
const mcHTML = (it, cls = '') => `<div class="qz-ch ${cls}">${(it.o || []).map((o, k) => `<button type="button" class="qz-opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
function sortable(box, items, onChange, extra = () => '') {
  box.innerHTML = `<ul class="qz-sort">${items.map(x => `<li draggable="true" data-v="${esc(x)}"><span class="qz-grip">⋮⋮</span><span class="qz-n"></span><span class="qz-tx">${esc(x)}</span><span class="qz-ud"><button type="button" class="up">▲</button><button type="button" class="dn">▼</button></span></li>`).join('')}</ul>${extra()}`;
  const ul = box.querySelector('ul'); let drag = null;
  const done = () => { [...ul.children].forEach((li, i) => { li.querySelector('.qz-n').textContent = i + 1; }); onChange([...ul.children].map(li => li.dataset.v)); };
  ul.addEventListener('dragstart', e => { drag = e.target.closest('li'); drag && drag.classList.add('drag'); });
  ul.addEventListener('dragend', () => { drag && drag.classList.remove('drag'); drag = null; done(); });
  ul.addEventListener('dragover', e => { e.preventDefault(); const li = e.target.closest('li'); if (!drag || !li || li === drag) return; const r = li.getBoundingClientRect(); ul.insertBefore(drag, e.clientY < r.top + r.height / 2 ? li : li.nextSibling); });
  ul.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li');
    if (b.classList.contains('up') && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling);
    if (b.classList.contains('dn') && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li); done(); });
  done();
}
let ytPromise = null;
function ensureYT() {
  if (window.YT && window.YT.Player) return Promise.resolve(true);
  if (!ytPromise) ytPromise = new Promise(res => {
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(true); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => res(false); document.head.appendChild(s); }
    setTimeout(() => res(!!(window.YT && window.YT.Player)), 9000);
  });
  return ytPromise;
}
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{6,})/); return m ? m[1] : null; };

/* Renderer: (box, q, st, ch, T) — st.a = jawaban; panggil ch() setiap berubah. T = registry timer */
const R = {
  multiple_choice: (b, q, st, ch) => { b.innerHTML = `<div class="qz-ch">${(q.pilihan || []).map(o => `<button type="button" class="qz-opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o) return; st.a = o.dataset.v; b.querySelectorAll('.qz-opt').forEach(x => x.classList.toggle('sel', x === o)); ch(); }; },
  multi_answer: (b, q, st, ch) => { st.a = []; b.innerHTML = `<p class="qz-hint">Pilih semua jawaban yang benar.</p><div class="qz-ch">${q.data.options.map((o, k) => `<button type="button" class="qz-opt qz-chk" data-k="${k}">${esc(o.text)}</button>`).join('')}</div>`;
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o) return; o.classList.toggle('sel'); st.a = [...b.querySelectorAll('.qz-opt.sel')].map(x => Number(x.dataset.k)); ch(); }; },
  true_false: (b, q, st, ch) => { b.innerHTML = `<div class="qz-tf"><button type="button" class="qz-opt" data-v="1">Benar</button><button type="button" class="qz-opt" data-v="0">Salah</button></div>`;
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o) return; st.a = o.dataset.v === '1'; b.querySelectorAll('.qz-opt').forEach(x => x.classList.toggle('sel', x === o)); ch(); }; },
  ordering: (b, q, st, ch) => sortable(b, shuffleNot(q.data.items), v => { st.a = v; ch(); }, () => '<p class="qz-hint">Geser kartu, atau pakai tombol ▲▼.</p>'),
  ranking: (b, q, st, ch) => sortable(b, shuffleNot(q.data.items), v => { st.a = v; ch(); }, () => '<p class="qz-hint">Urutkan dari yang paling utama (1) ke yang paling akhir.</p>'),
  matching: (b, q, st, ch) => { const L = q.data.pairs.map(p => p.left), Rr = shuffle(q.data.pairs.map(p => p.right)); st.a = L.map(() => null);
    const C = ['#E6007A', '#2563EB', '#16A34A', '#D97706', '#7C3AED', '#0891B2', '#DB2777', '#65A30D'];
    b.innerHTML = `<div class="qz-match"><div>${L.map((x, i) => `<div class="qz-mi" data-s="l" data-i="${i}">${esc(x)}<span class="qz-bd"></span></div>`).join('')}</div><div>${Rr.map(x => `<div class="qz-mi" data-s="r" data-v="${esc(x)}">${esc(x)}<span class="qz-bd"></span></div>`).join('')}</div></div><p class="qz-hint">Klik item kiri lalu pasangannya di kanan. Klik item yang sudah berpasangan untuk melepas.</p>`;
    let sel = null;
    const paint = () => { b.querySelectorAll('.qz-mi').forEach(el => { el.classList.remove('sel'); el.style.borderColor = ''; const d = el.querySelector('.qz-bd'); d.textContent = ''; d.style.background = ''; });
      st.a.forEach((r, i) => { if (r == null) return; const c = C[i % C.length]; const l = b.querySelector(`.qz-mi[data-s=l][data-i="${i}"]`), rr = [...b.querySelectorAll('.qz-mi[data-s=r]')].find(x => x.dataset.v === r);
        [l, rr].forEach(el => { if (!el) return; el.style.borderColor = c; const d = el.querySelector('.qz-bd'); d.textContent = i + 1; d.style.background = c; }); });
      if (sel) sel.classList.add('sel'); };
    b.onclick = e => { const el = e.target.closest('.qz-mi'); if (!el) return; const s = el.dataset.s;
      if (s === 'l' && st.a[el.dataset.i] != null) { st.a[el.dataset.i] = null; sel = null; paint(); return ch(); }
      if (s === 'r') { const li = st.a.indexOf(el.dataset.v); if (li >= 0) { st.a[li] = null; sel = null; paint(); return ch(); } }
      if (!sel || sel.dataset.s === s) { sel = el; return paint(); }
      const l = s === 'l' ? el : sel, r = s === 'r' ? el : sel; st.a[l.dataset.i] = r.dataset.v; sel = null; paint(); ch(); }; },
  categorize: (b, q, st, ch) => { const d = q.data; st.a = d.items.map(() => null); const order = shuffle(d.items.map((_, i) => i));
    b.innerHTML = `<div class="qz-pool" data-cat="">${order.map(i => `<span class="qz-chip" draggable="true" data-i="${i}">${esc(d.items[i].text)}</span>`).join('')}</div>
      <div class="qz-bks">${d.categories.map(c => `<div class="qz-bk" data-cat="${esc(c)}"><h5>${esc(c)}</h5><div class="qz-drop"></div></div>`).join('')}</div><p class="qz-hint">Geser item ke kotak, atau klik item lalu klik kotak tujuan.</p>`;
    let sel = null, drag = null;
    const put = (chip, zone) => { (zone.classList.contains('qz-pool') ? zone : zone.querySelector('.qz-drop')).appendChild(chip); st.a[chip.dataset.i] = zone.dataset.cat || null; ch(); };
    b.addEventListener('click', e => { const c = e.target.closest('.qz-chip'); if (c) { sel && sel.classList.remove('sel'); sel = c === sel ? null : c; sel && sel.classList.add('sel'); return; }
      const z = e.target.closest('.qz-bk,.qz-pool'); if (z && sel) { put(sel, z); sel.classList.remove('sel'); sel = null; } });
    b.addEventListener('dragstart', e => { drag = e.target.closest('.qz-chip'); });
    b.addEventListener('dragover', e => { if (e.target.closest('.qz-bk,.qz-pool')) e.preventDefault(); });
    b.addEventListener('drop', e => { const z = e.target.closest('.qz-bk,.qz-pool'); if (z && drag) { e.preventDefault(); put(drag, z); } drag = null; }); },
  hotspot: (b, q, st, ch) => { const d = q.data; const maxC = d.zones.length + Math.max(0, num(d.extraClicks, 2)); st.a = { found: [], clicks: 0, pts: [] };
    b.innerHTML = `<div class="qz-hs"><img src="${esc(d.image)}" draggable="false" alt=""><div class="qz-mk"></div></div><div class="qz-hud"><span>Ditemukan <b class="f">0</b>/${d.zones.length}</span><span>Sisa klik <b class="c">${maxC}</b></span></div>`;
    const wrap = b.querySelector('.qz-hs');
    wrap.addEventListener('click', e => { if (st.a.clicks >= maxC) return; const r = wrap.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      st.a.clicks++; const zi = d.zones.findIndex(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
      const hit = zi >= 0 && !st.a.found.includes(zi); if (hit) st.a.found.push(zi);
      wrap.querySelector('.qz-mk').insertAdjacentHTML('beforeend', `<span class="qz-dot ${zi >= 0 ? 'hit' : ''}" style="left:${x}%;top:${y}%"></span>`);
      b.querySelector('.f').textContent = st.a.found.length; b.querySelector('.c').textContent = maxC - st.a.clicks; ch(); }); },
  spot: (b, q, st, ch) => { st.a = []; b.innerHTML = `<div class="qz-doc">${q.data.title ? `<h5>${esc(q.data.title)}</h5>` : ''}${q.data.segments.map((s, i) => `<span class="qz-seg" data-i="${i}">${esc(s.text)}</span> `).join('')}</div><p class="qz-hint">Klik kalimat yang salah untuk menandai, klik lagi untuk batal. Tanda yang keliru mengurangi nilai.</p>`;
    b.onclick = e => { const s = e.target.closest('.qz-seg'); if (!s) return; s.classList.toggle('mark'); st.a = [...b.querySelectorAll('.qz-seg.mark')].map(x => Number(x.dataset.i)); ch(); }; },
  fill_blank: (b, q, st, ch) => { const p = parseBlanks(q.data.text); st.a = p.blanks.map(() => ''); let k = 0;
    b.innerHTML = `<div class="qz-fb">${p.parts.map(x => { if (x !== null) return esc(x); const i = k++; return `<select data-i="${i}"><option value="">— pilih —</option>${shuffle(p.blanks[i].options).map(o => `<option>${esc(o)}</option>`).join('')}</select>`; }).join('')}</div>`;
    b.onchange = e => { const s = e.target.closest('select'); if (!s) return; st.a[s.dataset.i] = s.value; ch(); }; },
  slider: (b, q, st, ch) => { const d = q.data; const mn = num(d.min), mx = num(d.max, 100); const start = mn + Math.round((mx - mn) / 2 / num(d.step, 1)) * num(d.step, 1);
    b.innerHTML = `<div class="qz-sl"><div class="qz-sv"><b>${start}</b> <small>${esc(d.unit)}</small></div><input type="range" min="${mn}" max="${mx}" step="${num(d.step, 1)}" value="${start}"><div class="qz-rg"><span>${mn}</span><span>${mx}</span></div><p class="qz-hint">Geser untuk memilih angka.</p></div>`;
    const r = b.querySelector('input'); r.oninput = () => { b.querySelector('.qz-sv b').textContent = r.value; st.a = Number(r.value); ch(); }; },
  sjt: (b, q, st, ch) => { const d = q.data; st.a = { best: null, worst: null }; const ord = shuffle(d.options.map((_, i) => i));
    b.innerHTML = `${d.case ? `<div class="qz-case">${esc(d.case)}</div>` : ''}<table class="qz-sjt"><thead><tr><th>Respons</th><th>Paling Efektif</th><th>Paling Tidak Efektif</th></tr></thead><tbody>${ord.map(i => `<tr><td>${esc(d.options[i].text)}</td><td><input type="radio" name="b" value="${i}"></td><td><input type="radio" name="w" value="${i}"></td></tr>`).join('')}</tbody></table>`;
    const nm = 'sjt' + rid(); b.querySelectorAll('input[name=b]').forEach(x => x.name = nm + 'b'); b.querySelectorAll('input[name=w]').forEach(x => x.name = nm + 'w');
    b.onchange = e => { const t = e.target; if (t.name === nm + 'b') st.a.best = Number(t.value); if (t.name === nm + 'w') st.a.worst = Number(t.value); ch(); }; },
  branching: (b, q, st, ch) => { const nodes = q.data.nodes; const by = Object.fromEntries(nodes.map(n => [n.id, n])); let cur = nodes[0]?.id; st.a = { path: [], pts: 0, done: false };
    const draw = () => { const n = by[cur]; const end = !n || n.end || !(n.choices || []).length;
      b.innerHTML = `${st.a.path.length ? `<div class="qz-path">${st.a.path.map(x => `<span>${esc(x)}</span>`).join('<i>→</i>')}</div>` : ''}<div class="qz-scene ${n && n.end ? 'end-' + n.end : ''}"><div class="qz-who">${esc(n?.who || '')}</div><p>${esc(n?.text || '')}</p></div>
        ${end ? '<p class="qz-done">✓ Skenario selesai.</p>' : `<div class="qz-ch">${n.choices.map((c, k) => `<button type="button" class="qz-opt" data-k="${k}">${esc(c.text)}</button>`).join('')}</div>`}`;
      if (end && !st.a.done) { st.a.done = true; ch(); } };
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o || st.a.done) return; const c = by[cur].choices[o.dataset.k]; st.a.pts += num(c.points); st.a.path.push(c.text); cur = c.next; ch(); draw(); }; draw(); },
  chat: (b, q, st, ch, T) => { const d = q.data; let i = 0; st.a = { picks: [], done: false };
    b.innerHTML = `<div class="qz-chat"><div class="qz-ctop"><span class="qz-av">${esc((d.persona || '?')[0])}</span><b>${esc(d.persona)}</b></div><div class="qz-msgs"></div><div class="qz-rep"></div></div>`;
    const ms = b.querySelector('.qz-msgs'), rp = b.querySelector('.qz-rep'); const add = (t, c) => { if (!t) return; ms.insertAdjacentHTML('beforeend', `<div class="qz-bub ${c}">${esc(t)}</div>`); ms.scrollTop = ms.scrollHeight; };
    const turn = () => { if (i >= d.turns.length) { rp.innerHTML = '<p class="qz-done">✓ Percakapan selesai.</p>'; st.a.done = true; return ch(); }
      const tn = d.turns[i]; add(tn.cust, 'c'); rp.innerHTML = `<div class="qz-lbl">Pilih balasan Anda:</div><div class="qz-ch">${shuffle(tn.opts.map((o, k) => k)).map(k => `<button type="button" class="qz-opt" data-k="${k}">${esc(tn.opts[k].text)}</button>`).join('')}</div>`; };
    rp.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o) return; const k = Number(o.dataset.k); const op = d.turns[i].opts[k]; st.a.picks[i] = k; add(op.text, 'a'); rp.innerHTML = `<div class="qz-lbl">${esc(d.persona)} sedang mengetik…</div>`;
      T.later(() => { add(op.react, 'c'); i++; T.later(turn, 500); }, 700); };
    turn(); },
  video: (b, q, st, ch, T) => { const d = q.data; const cps = [...d.checkpoints].map((c, i) => ({ ...c, i })).sort((x, y) => num(x.time) - num(y.time)); st.a = { picks: d.checkpoints.map(() => null), done: false };
    const id = 'qzyt' + rid(); const vid = ytId(d.url);
    b.innerHTML = `<div class="qz-vid"><div id="${id}"></div></div><div class="qz-cp" hidden></div><div class="qz-hud"><span>Checkpoint <b class="n">0</b>/${cps.length}</span><span class="qz-vmsg">Putar video. Video akan berhenti dan menampilkan pertanyaan.</span></div>`;
    const panel = b.querySelector('.qz-cp'); let player = null, open = null;
    const answered = () => st.a.picks.filter(x => x != null).length;
    const finish = () => { if (answered() >= cps.length && !st.a.done) { st.a.done = true; b.querySelector('.qz-vmsg').textContent = '✓ Semua checkpoint terjawab.'; ch(); } };
    const ask = (cp, after) => { open = cp; panel.hidden = false; panel.innerHTML = `<div class="qz-lbl">⏸ Checkpoint · detik ${num(cp.time)}</div><div class="qz-gq">${esc(cp.q)}</div>${mcHTML(cp)}`;
      panel.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o || st.a.picks[cp.i] != null) return; st.a.picks[cp.i] = Number(o.dataset.k); o.classList.add('sel');
        b.querySelector('.n').textContent = answered(); ch(); T.later(() => { panel.hidden = true; open = null; finish(); if (after) after(); else { try { player && player.playVideo(); } catch (_) {} } }, 700); }; };
    const fallback = () => { b.querySelector('.qz-vid').innerHTML = `<div class="qz-case"><span>Video tidak dapat dimuat di perangkat ini${d.url ? ` — <a href="${esc(d.url)}" target="_blank" rel="noopener">buka video di tab baru</a>` : ''}. Jawab pertanyaan berikut.</span></div>`;
      const next = () => { const cp = cps.find(c => st.a.picks[c.i] == null); if (cp) ask(cp, next); }; next(); };
    if (!vid) return fallback();
    ensureYT().then(ok => { if (!ok || !document.getElementById(id)) return fallback();
      player = new YT.Player(id, { videoId: vid, playerVars: { rel: 0, modestbranding: 1, playsinline: 1 } });
      T.every(() => { if (!player || !player.getCurrentTime || st.a.done) return; let t = 0; try { t = player.getCurrentTime(); } catch (_) { return; }
        const cp = cps.find(c => st.a.picks[c.i] == null && t >= num(c.time));
        if (cp) { try { if (player.getPlayerState() === 1) player.pauseVideo(); if (t > num(cp.time) + 1.5) player.seekTo(num(cp.time), true); } catch (_) {} if (open !== cp) ask(cp); } }, 300); }); },
  timed: (b, q, st, ch, T) => { const d = q.data; const its = d.items; const sec = Math.max(3, num(d.seconds, 10)); let i = 0, left = 0, lock = false; st.a = { picks: its.map(() => null), pts: 0, done: false };
    b.innerHTML = `<div class="qz-stage"><div class="qz-big">⚡</div><p>${its.length} soal · ${sec} detik per soal. Jawab cepat untuk bonus poin.</p><button type="button" class="qz-go">Mulai</button></div>`;
    const show = () => { if (i >= its.length) { st.a.done = true; b.innerHTML = `<div class="qz-stage"><div class="qz-big">🏁</div><b>${st.a.pts} poin</b><p class="qz-done">✓ Selesai.</p></div>`; return ch(); }
      const it = its[i]; left = sec; lock = false;
      b.innerHTML = `<div class="qz-hud"><span>Soal ${i + 1}/${its.length}</span><span>⏱ <b class="s">${sec}</b>s</span><span class="qz-pts">${st.a.pts} pts</span></div><div class="qz-tbar"><i></i></div><div class="qz-gq">${esc(it.q)}</div>${mcHTML(it, 'g2')}<div class="qz-fbm"></div>`;
      T.clear(); T.every(() => { left = Math.max(0, left - 0.1); const bar = b.querySelector('.qz-tbar i'); if (!bar) return; bar.style.width = (left / sec * 100) + '%'; b.querySelector('.s').textContent = Math.ceil(left);
        if (left <= 0 && !lock) { lock = true; T.clear(); b.querySelector('.qz-fbm').textContent = '⏰ Waktu habis'; T.later(() => { i++; show(); }, 800); } }, 100); };
    b.onclick = e => { if (e.target.closest('.qz-go')) return show(); const o = e.target.closest('.qz-opt'); if (!o || lock) return; lock = true; T.clear();
      const k = Number(o.dataset.k); st.a.picks[i] = k; const ok = mcOk(its[i], k); const gain = ok ? 100 + Math.round(left) * 10 : 0; st.a.pts += gain; o.classList.add('sel');
      b.querySelector('.qz-fbm').textContent = 'Jawaban tersimpan'; ch(); T.later(() => { i++; show(); }, 600); }; },
  escape: (b, q, st, ch) => { const its = q.data.items; const digits = its.map(() => String(Math.floor(Math.random() * 10))); let cur = 0; let triedWrong = false; st.a = { first: its.map(() => false), wrong: 0, pts: 0, done: false };
    const locks = () => `<div class="qz-locks">${its.map((_, i) => `<div class="qz-lock ${i < cur ? 'open' : i === cur ? 'cur' : ''}"><span>${i < cur ? '🔓' : '🔒'}</span><b>${i < cur ? digits[i] : '?'}</b></div>`).join('')}</div>`;
    const draw = () => { if (cur < its.length) { b.innerHTML = `${locks()}<div class="qz-hud"><span>Gembok ${cur + 1}/${its.length}</span><span>Salah: ${st.a.wrong}</span></div><div class="qz-gq">${esc(its[cur].q)}</div>${mcHTML(its[cur])}<div class="qz-fbm"></div>`; }
      else if (!st.a.done) { b.innerHTML = `${locks()}<div class="qz-stage"><div class="qz-gq">🚪 Masukkan kode keluar</div><div class="qz-code">${digits.map((_, k) => `<input maxlength="1" inputmode="numeric" data-k="${k}">`).join('')}</div><button type="button" class="qz-go qz-open">Buka Pintu</button><div class="qz-fbm"></div></div>`;
        const ins = [...b.querySelectorAll('.qz-code input')]; ins.forEach((x, k) => x.oninput = () => { if (x.value && ins[k + 1]) ins[k + 1].focus(); }); }
      else b.innerHTML = `${locks()}<div class="qz-stage"><div class="qz-big">🎉</div><b>Berhasil keluar!</b><p class="qz-done">✓ Selesai · salah ${st.a.wrong}x</p></div>`; };
    b.onclick = e => { if (e.target.closest('.qz-open')) { const code = [...b.querySelectorAll('.qz-code input')].map(x => x.value).join(''); if (code === digits.join('')) { st.a.done = true; st.a.pts = Math.max(0, its.length * 100 - st.a.wrong * 50); draw(); ch(); } else { b.querySelector('.qz-fbm').textContent = '✗ Kode salah, cek digit pada gembok.'; } return; }
      const o = e.target.closest('.qz-opt'); if (!o || o.disabled) return; const k = Number(o.dataset.k);
      if (mcOk(its[cur], k)) { if (!triedWrong) st.a.first[cur] = true; o.classList.add('ok'); cur++; triedWrong = false; ch(); setTimeout(draw, 450); }
      else { st.a.wrong++; triedWrong = true; o.classList.add('no'); o.disabled = true; b.querySelector('.qz-fbm').textContent = '✗ Gembok masih terkunci, coba lagi.'; ch(); } };
    draw(); },
  jeopardy: (b, q, st, ch) => { const d = q.data; st.a = { st: d.cells.map(() => ''), pts: 0, done: false }; let open = null;
    const draw = () => { b.innerHTML = `<div class="qz-hud"><span>Buka semua kotak</span><span class="qz-pts">${st.a.pts} pts</span></div><div class="qz-jg" style="grid-template-columns:repeat(${d.categories.length},1fr)">${d.categories.map(c => `<div class="qz-jh">${esc(c)}</div>`).join('')}
      ${d.values.map((v, vi) => d.categories.map((_, ci) => { const k = d.cells.findIndex(x => x.c === ci && x.v === vi); const s = st.a.st[k]; return `<button type="button" class="qz-jc ${s ? 'used' : ''} ${open === k ? 'cur' : ''}" data-k="${k}" ${s ? 'disabled' : ''}>${s ? '✓' : esc(v)}</button>`; }).join('')).join('')}</div>
      ${open != null ? `<div class="qz-jq"><div class="qz-lbl">${esc(d.categories[d.cells[open].c])} · ${esc(d.values[d.cells[open].v])}</div><div class="qz-gq">${esc(d.cells[open].q)}</div>${mcHTML(d.cells[open])}</div>` : ''}${st.a.done ? '<p class="qz-done">✓ Semua kotak sudah dibuka.</p>' : ''}`; };
    b.onclick = e => { const c = e.target.closest('.qz-jc'); if (c && !c.disabled) { open = Number(c.dataset.k); return draw(); }
      const o = e.target.closest('.qz-opt'); if (!o || open == null) return; const cell = d.cells[open]; const ok = mcOk(cell, Number(o.dataset.k)); st.a.st[open] = ok ? 'r' : 'w'; if (ok) st.a.pts += num(d.values[cell.v]);
      open = null; if (st.a.st.every(Boolean)) st.a.done = true; ch(); draw(); };
    draw(); },
  streak: (b, q, st, ch, T) => { const d = q.data; const its = d.items; const L = Math.max(1, num(d.lives, 3)); let i = 0, lives = L, streak = 0, lock = false; st.a = { picks: its.map(() => null), pts: 0, done: false };
    const end = () => { st.a.done = true; b.innerHTML = `<div class="qz-stage"><div class="qz-big">${lives ? '🏆' : '💀'}</div><b>${lives ? 'Selesai!' : 'Game over'}</b><p>${st.a.pts} poin${lives ? '' : ' · soal tersisa dihitung salah'}</p></div>`; ch(); };
    const draw = () => { if (!lives || i >= its.length) return end(); lock = false; const it = its[i];
      b.innerHTML = `<div class="qz-hud"><span>${'❤️'.repeat(lives)}${'🤍'.repeat(L - lives)}</span><span>🔥 Streak ${streak} · ×${Math.max(1, Math.min(streak, 3))}</span><span class="qz-pts">${st.a.pts} pts</span></div><div class="qz-lbl">Soal ${i + 1}/${its.length}</div><div class="qz-gq">${esc(it.q)}</div>${mcHTML(it, 'g2')}<div class="qz-fbm"></div>`; };
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o || lock) return; lock = true; const k = Number(o.dataset.k); st.a.picks[i] = k; const ok = mcOk(its[i], k); o.classList.add(ok ? 'ok' : 'no');
      if (ok) { streak++; const g = 10 * Math.min(streak, 3); st.a.pts += g; b.querySelector('.qz-fbm').textContent = `✓ +${g}`; } else { streak = 0; lives--; b.querySelector('.qz-fbm').textContent = '💔 −1 nyawa'; }
      i++; ch(); T.later(draw, 650); };
    draw(); },
  short_answer: (b, q, st, ch) => { b.innerHTML = `<textarea rows="3" placeholder="Tulis jawaban Anda…"></textarea>`; b.querySelector('textarea').oninput = e => { st.a = e.target.value; ch(); }; },
  free_text: (b, q, st, ch) => { b.innerHTML = `<textarea rows="4" placeholder="Tulis jawaban Anda…"></textarea>`; b.querySelector('textarea').oninput = e => { st.a = e.target.value; ch(); }; },
  likert: (b, q, st, ch) => { b.innerHTML = `<div class="qz-scale">${[1, 2, 3, 4].map(v => `<button type="button" class="qz-opt" data-v="${v}">${v}</button>`).join('')}</div>`;
    b.onclick = e => { const o = e.target.closest('.qz-opt'); if (!o) return; st.a = Number(o.dataset.v); b.querySelectorAll('.qz-opt').forEach(x => x.classList.toggle('sel', x === o)); ch(); }; },
  file_upload: (b, q, st, ch, T, ctx) => { const rub = q.data.rubric || [];
    b.innerHTML = `${rub.length ? `<div class="qz-case"><b>Kriteria penilaian:</b><ul>${rub.map(r => `<li>${esc(r.item)}</li>`).join('')}</ul></div>` : ''}<label class="qz-upl"><input type="file" hidden><span>📤 Klik untuk upload file / foto</span></label><div class="qz-upr"></div>`;
    b.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (!f) return; const r = b.querySelector('.qz-upr');
      if (!ctx.uploadFile) { r.textContent = 'Upload tidak tersedia di halaman ini.'; return; } r.textContent = 'Mengupload…';
      try { st.a = await ctx.uploadFile(f); r.textContent = `✓ ${f.name} terupload.`; ch(); } catch (err) { r.textContent = 'Gagal upload: ' + err.message; } }; },
  assignment: (b, q, st, ch, T, ctx) => { const d = q.data; const f = d.format || {}; st.a = { files: [], link: '', text: '' };
    b.innerHTML = `<div class="qz-case qz-ins">${esc(q.pertanyaan)}</div>
      ${d.lampiran.length ? `<div class="qz-lbl">Lampiran</div><div class="qz-att">${d.lampiran.map(a => `<a href="${esc(a.url)}" target="_blank" rel="noopener">📎 ${esc(a.nama)}</a>`).join('')}</div>` : ''}
      ${d.rubric.length ? `<div class="qz-lbl">Kriteria penilaian</div><ul class="qz-sum" style="margin-bottom:10px">${d.rubric.map(r => `<li>${esc(r.item)}</li>`).join('')}</ul>` : ''}
      <div class="qz-lbl" style="margin-top:6px">Kumpulkan tugas Anda</div>
      ${f.file ? `<label class="qz-upl"><input type="file" multiple hidden><span>📤 Klik untuk upload file</span></label><div class="qz-upr"></div>` : ''}
      ${f.link ? `<input type="url" class="qz-link" placeholder="Tempel link hasil tugas (Google Drive, OneDrive, dll)">` : ''}
      ${f.text ? `<textarea rows="5" placeholder="Tulis jawaban / laporan tugas Anda…"></textarea>` : ''}`;
    const fileIn = b.querySelector('input[type=file]'), res = b.querySelector('.qz-upr');
    const list = () => { res.innerHTML = st.a.files.map((x, k) => `<div class="qz-row"><span class="qz-tx">✓ ${esc(x.nama)}</span><button type="button" class="qz-x" data-rm="${k}">✕</button></div>`).join(''); };
    if (fileIn) { fileIn.onchange = async e => { const files = [...e.target.files]; if (!files.length) return; if (!ctx.uploadFile) { res.textContent = 'Upload tidak tersedia di halaman ini.'; return; }
        res.insertAdjacentHTML('beforeend', '<div class="qz-hint">Mengupload…</div>');
        try { for (const x of files) st.a.files.push(await ctx.uploadFile(x)); } catch (err) { alert('Gagal upload: ' + err.message); } fileIn.value = ''; list(); ch(); };
      res.onclick = e => { const k = e.target.dataset.rm; if (k == null) return; st.a.files.splice(Number(k), 1); list(); ch(); }; }
    const ln = b.querySelector('.qz-link'); if (ln) ln.oninput = () => { st.a.link = ln.value.trim(); ch(); };
    const tx = b.querySelector('textarea'); if (tx) tx.oninput = () => { st.a.text = tx.value; ch(); }; },
};

/** Pasang satu soal untuk peserta. ctx: { uploadFile(file) → {url,nama}, onChange() } → { answer(), complete(), destroy() } */
export function mountQuestion(root, q, ctx = {}) {
  norm(q);
  const st = { a: null }; const timers = new Set();
  const T = { every(fn, ms) { const id = setInterval(fn, ms); timers.add(id); return id; }, later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }, clear() { timers.forEach(id => { clearInterval(id); clearTimeout(id); }); timers.clear(); } };
  const ch = () => ctx.onChange && ctx.onChange();
  root.classList.add('qz-q');
  (R[q.tipe] || ((b) => { b.innerHTML = '<p class="qz-hint">Tipe soal tidak dikenal.</p>'; }))(root, q, st, ch, T, ctx);
  return { answer: () => st.a, complete: () => isComplete(q, st.a), destroy: () => T.clear() };
}

/* ---------- CSS bersama (disuntik sekali) ---------- */
const CSS = `
.qz-q{font-size:14px}.qz-hint{font-size:12px;color:var(--text-3,#9C9A92);margin:6px 0}.qz-lbl{font-size:12px;color:var(--text-2,#6B6B6B);font-weight:600;margin-bottom:6px}
.qz-ch{display:flex;flex-direction:column;gap:8px}.qz-ch.g2{display:grid;grid-template-columns:1fr 1fr}@media(max-width:560px){.qz-ch.g2{grid-template-columns:1fr}}
.qz-opt{font:inherit;text-align:left;padding:10px 14px;border:1px solid var(--border,#ECEAE3);border-radius:10px;background:var(--surface,#fff);cursor:pointer;color:var(--text,#1A1A1A);transition:border-color .15s,background .15s}
.qz-opt:hover{border-color:#f3a6cd}.qz-opt.sel{border-color:var(--pink,#E6007A);background:var(--pink-bg,#FCE7F1)}.qz-opt.ok{border-color:#16A34A;background:#DCFCE7}.qz-opt.no{border-color:#DC2626;background:#FEE2E2}.qz-opt:disabled{opacity:.6;cursor:default}
.qz-chk::before{content:'';display:inline-block;width:14px;height:14px;border:1.5px solid #bbb;border-radius:4px;margin-right:10px;vertical-align:-2px}.qz-chk.sel::before{background:var(--pink,#E6007A);border-color:var(--pink,#E6007A)}
.qz-tf,.qz-scale{display:flex;gap:10px}.qz-tf .qz-opt,.qz-scale .qz-opt{flex:1;text-align:center;font-weight:700}.qz-scale .qz-opt.sel{background:var(--pink,#E6007A);color:#fff}
.qz-sort{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.qz-sort li{display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border,#ECEAE3);border-radius:10px;background:var(--surface,#fff);cursor:grab;user-select:none}
.qz-sort li.drag{opacity:.45}.qz-grip{color:#bbb;letter-spacing:-2px}.qz-n{min-width:22px;height:22px;border-radius:99px;background:var(--pink-bg,#FCE7F1);color:var(--pink,#E6007A);font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;padding:0 6px}
.qz-tx{flex:1}.qz-ud{display:flex;gap:4px}.qz-ud button{border:1px solid var(--border,#ECEAE3);background:var(--surface-2,#F7F6F2);border-radius:6px;width:28px;height:26px;cursor:pointer;font-size:10px}
.qz-match{display:grid;grid-template-columns:1fr 1fr;gap:14px}.qz-match>div{display:flex;flex-direction:column;gap:8px}.qz-mi{position:relative;padding:10px 34px 10px 12px;border:2px solid var(--border,#ECEAE3);border-radius:10px;background:var(--surface,#fff);cursor:pointer}
.qz-mi.sel{border-color:#111;box-shadow:0 0 0 3px rgba(0,0,0,.06)}.qz-bd{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:20px;height:20px;border-radius:99px;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}
.qz-pool{display:flex;flex-wrap:wrap;gap:8px;min-height:48px;padding:10px;border:1.5px dashed var(--border,#ECEAE3);border-radius:10px;margin-bottom:10px}
.qz-chip{padding:7px 12px;border:1px solid var(--border,#ECEAE3);border-radius:99px;background:var(--surface,#fff);cursor:pointer;font-size:13px}.qz-chip.sel{border-color:var(--pink,#E6007A);background:var(--pink-bg,#FCE7F1)}
.qz-bks{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.qz-bk{border:1.5px solid var(--border,#ECEAE3);border-radius:10px;padding:10px;min-height:96px;background:var(--surface-2,#F7F6F2);cursor:pointer}.qz-bk h5{margin:0 0 8px;font-size:13px}.qz-drop{display:flex;flex-wrap:wrap;gap:6px}
.qz-hs{position:relative;display:inline-block;max-width:100%;cursor:crosshair;border-radius:10px;overflow:hidden;line-height:0}.qz-hs img{max-width:100%;display:block;user-select:none}.qz-mk{position:absolute;inset:0;pointer-events:none}
.qz-dot{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:99px;border:3px solid #DC2626;background:rgba(220,38,38,.18)}.qz-dot.hit{border-color:#16A34A;background:rgba(22,163,74,.22)}
.qz-hud{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--text-2,#6B6B6B);margin:8px 0}.qz-pts{font-weight:700;color:var(--pink,#E6007A)}
.qz-doc{padding:14px 16px;background:var(--surface-2,#F7F6F2);border-radius:10px;line-height:1.9}.qz-doc h5{margin:0 0 6px;font-size:13px}.qz-seg{cursor:pointer;border-radius:4px;padding:1px 2px}.qz-seg:hover{background:#FEF3C7}.qz-seg.mark{background:#FEE2E2;text-decoration:underline wavy #DC2626}
.qz-fb{line-height:2.3}.qz-fb select{font:inherit;padding:4px 8px;border:1px solid var(--pink,#E6007A);border-radius:8px;margin:0 3px;background:var(--surface,#fff);width:auto;display:inline-block}
.qz-sl{max-width:520px}.qz-sv{font-size:26px;font-weight:700;color:var(--pink,#E6007A)}.qz-sv small{font-size:13px;color:var(--text-2,#6B6B6B)}.qz-sl input{width:100%;accent-color:#E6007A}.qz-rg{display:flex;justify-content:space-between;font-size:12px;color:var(--text-3,#9C9A92)}
.qz-case{padding:12px 14px;background:var(--surface-2,#F7F6F2);border-radius:10px;margin-bottom:10px;line-height:1.5}.qz-case ul{margin:6px 0 0 18px;padding:0}
.qz-sjt{width:100%;border-collapse:collapse;font-size:13px}.qz-sjt th{font-size:11px;color:var(--text-2,#6B6B6B);text-align:center;padding:6px;border-bottom:1px solid var(--border,#ECEAE3)}.qz-sjt th:first-child{text-align:left}.qz-sjt td{padding:9px 6px;border-bottom:1px solid var(--border,#ECEAE3)}.qz-sjt td:not(:first-child){text-align:center;width:90px}
.qz-path{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:11px;margin-bottom:8px}.qz-path span{background:var(--surface-2,#F7F6F2);padding:3px 8px;border-radius:99px}.qz-path i{color:#bbb;font-style:normal}
.qz-scene{padding:14px;border-radius:10px;background:#EFF6FF;margin-bottom:10px}.qz-scene.end-good{background:#DCFCE7}.qz-scene.end-bad{background:#FEE2E2}.qz-scene p{margin:4px 0 0;line-height:1.5}.qz-who{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--text-2,#6B6B6B)}
.qz-done{color:#16A34A;font-weight:700;font-size:13px;margin:8px 0 0}
.qz-chat{border:1px solid var(--border,#ECEAE3);border-radius:12px;overflow:hidden}.qz-ctop{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--surface-2,#F7F6F2);font-size:13px}.qz-av{width:28px;height:28px;border-radius:99px;background:var(--pink,#E6007A);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}
.qz-msgs{padding:12px;display:flex;flex-direction:column;gap:8px;max-height:300px;overflow:auto;background:#FAFAF8}.qz-bub{max-width:80%;padding:8px 12px;border-radius:14px;font-size:13px;line-height:1.45}.qz-bub.c{align-self:flex-start;background:#fff;border:1px solid var(--border,#ECEAE3)}.qz-bub.a{align-self:flex-end;background:var(--pink,#E6007A);color:#fff}.qz-rep{padding:10px 12px;border-top:1px solid var(--border,#ECEAE3)}
.qz-vid{position:relative;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden}.qz-vid>div,.qz-vid iframe{width:100%;height:100%;border:0}.qz-vid .qz-case{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:0}
.qz-cp{margin-top:10px;padding:12px;border:2px solid #FACC15;border-radius:10px;background:#FFFBEB}.qz-gq{font-weight:600;margin:6px 0 10px;line-height:1.45}
.qz-stage{text-align:center;padding:18px 10px}.qz-big{font-size:40px}.qz-go{font:inherit;font-weight:700;color:#fff;background:var(--pink,#E6007A);border:0;border-radius:10px;padding:10px 22px;cursor:pointer;margin-top:8px}
.qz-tbar{height:6px;background:var(--pink-bg,#FCE7F1);border-radius:99px;overflow:hidden;margin-bottom:8px}.qz-tbar i{display:block;height:100%;width:100%;background:var(--pink,#E6007A)}.qz-fbm{font-size:12.5px;font-weight:600;margin-top:8px;min-height:18px;color:var(--text-2,#6B6B6B)}
.qz-locks{display:flex;gap:10px;justify-content:center;margin-bottom:8px;flex-wrap:wrap}.qz-lock{width:56px;padding:8px 0;border:1.5px solid var(--border,#ECEAE3);border-radius:10px;text-align:center;display:flex;flex-direction:column;gap:2px}.qz-lock.cur{border-color:var(--pink,#E6007A)}.qz-lock.open{border-color:#16A34A;background:#DCFCE7}.qz-lock span{font-size:18px}
.qz-code{display:flex;gap:8px;justify-content:center;margin:8px 0}.qz-code input{width:42px;height:46px;text-align:center;font-size:20px;font-weight:700;border:1.5px solid var(--border,#ECEAE3);border-radius:10px;margin:0;padding:0}
.qz-jg{display:grid;gap:6px}.qz-jh{font-size:11px;font-weight:700;text-align:center;padding:6px 4px;background:var(--surface-2,#F7F6F2);border-radius:8px}.qz-jc{font:inherit;font-weight:700;padding:14px 0;border:0;border-radius:8px;background:#1E3A8A;color:#FDE047;cursor:pointer}.qz-jc.cur{outline:3px solid var(--pink,#E6007A)}.qz-jc.used{background:#E5E7EB;color:#6B7280;cursor:default}
.qz-jq{margin-top:12px;padding:12px;border:1.5px solid var(--border,#ECEAE3);border-radius:10px}
.qz-upl{display:block;padding:18px;border:1.5px dashed var(--border,#ECEAE3);border-radius:10px;text-align:center;cursor:pointer;color:var(--text-2,#6B6B6B)}.qz-upr{font-size:12.5px;margin-top:6px;color:var(--text-2,#6B6B6B)}
.qz-q textarea{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--border,#ECEAE3);border-radius:10px;box-sizing:border-box}
/* editor */
.qz-ed .qz-row{display:flex;gap:8px;align-items:center;margin-bottom:6px}.qz-ed .qz-row input[type=text],.qz-ed .qz-row select{flex:1;margin:0;min-width:0}.qz-ed input[type=number]{margin:0}.qz-ed textarea{width:100%;margin:0 0 6px;box-sizing:border-box}
.qz-ed .qz-ind{margin-left:26px}.qz-eh{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--text-2,#6B6B6B);margin:12px 0 6px}
.qz-x{border:0;background:none;color:#DC2626;cursor:pointer;font-size:13px;padding:4px 6px;flex:0 0 auto}.qz-mv{border:1px solid var(--border,#ECEAE3);background:var(--surface-2,#F7F6F2);border-radius:6px;cursor:pointer;font-size:9px;width:24px;height:24px;flex:0 0 auto}
.qz-add{font:inherit;font-size:12px;font-weight:700;color:var(--pink,#E6007A);background:none;border:0;cursor:pointer;padding:4px 0;display:inline-flex}.qz-up{border:1px solid var(--pink,#E6007A);border-radius:8px;padding:6px 10px;white-space:nowrap;flex:0 0 auto}
.qz-sub{border:1px solid var(--border,#ECEAE3);border-radius:10px;padding:10px;margin-bottom:8px;background:var(--surface-2,#F7F6F2)}.qz-sub .qz-sub{background:var(--surface,#fff)}
.qz-lbl{white-space:nowrap}.qz-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--border,#ECEAE3);border-radius:99px;font-size:12px;cursor:pointer;white-space:nowrap;flex:0 0 auto}.qz-pill input{margin:0}.qz-pill-no{border-color:#DC2626;color:#DC2626;background:#FEE2E2}
.qz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.qz-grid label{font-size:12px;color:var(--text-2,#6B6B6B);display:flex;flex-direction:column;gap:4px}.qz-grid input{width:100%!important;flex:none!important}
.qz-prev{padding:10px 12px;background:var(--surface-2,#F7F6F2);border-radius:10px;font-size:13px;line-height:1.8}.qz-blank{background:var(--pink-bg,#FCE7F1);color:var(--pink,#E6007A);font-weight:700;padding:1px 8px;border-radius:6px}
.qz-hsed{position:relative;display:inline-block;max-width:100%;cursor:crosshair;line-height:0;border-radius:10px;overflow:hidden;margin-bottom:8px;touch-action:none}.qz-hsed img{max-width:100%;max-height:420px;display:block;user-select:none}.qz-zl{position:absolute;inset:0}
.qz-zone{position:absolute;border:2px solid #16A34A;background:rgba(22,163,74,.18);border-radius:4px}.qz-zone span{position:absolute;left:3px;top:3px;background:#16A34A;color:#fff;font-size:11px;font-weight:700;line-height:1;padding:3px 5px;border-radius:4px}.qz-drawing{border-style:dashed}
.qz-det summary{font-size:12px;color:var(--text-2,#6B6B6B);cursor:pointer;margin:8px 0}
.qz-ins{white-space:pre-wrap}.qz-att{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}.qz-att a{color:var(--pink,#E6007A);font-weight:600;text-decoration:none;font-size:13px}
.qz-link{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid var(--border,#ECEAE3);border-radius:10px;margin:8px 0}.qz-q .qz-upr .qz-row{display:flex;align-items:center;gap:8px}
.qz-sum{margin:4px 0 0 18px;padding:0;font-size:12.5px;color:var(--text-2,#6B6B6B)}.qz-ok{color:#16A34A}.qz-no{color:#DC2626}
`;
export function injectCss() { if (document.getElementById('qz-css')) return; const s = document.createElement('style'); s.id = 'qz-css'; s.textContent = CSS; document.head.appendChild(s); }
