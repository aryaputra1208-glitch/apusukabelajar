/* =========================================================
   PROGRAM ENGINE — mesin program generik LMS (Program Builder)
   Satu mesin untuk banyak jenis program (leveling kurir, MT, onboarding, sertifikasi, ...).
   Program berbeda hanya di PENGATURAN, bukan di kode.

   Koleksi:
   - programs/{id}            : definisi program (lihat newProgram / newStage / newItem)
   - programEnroll/{pid__nik} : peserta program { programId, nik, nama, email, stageId, stageStart, startDate, status, history[], viewerEmails[] }
   - programRecords/{auto}    : bukti/aktivitas item { programId, enrollId, nik, email, stageId, itemId, tipe, status, nilai, catatan, link, by, at, reviewedBy, reviewNote, viewerEmails[] }

   Status item modul diambil OTOMATIS dari data LMS yang sudah ada:
   - online : attempts (post-test) milik peserta (email/uid) dengan skor ≥ nilai lulus
   - offline: roster (terdaftar) → attendanceLog (hadir) → attempts offline by NIK (post-test)
   ========================================================= */

export const ITEM_TYPES = {
  module:     { label: 'Training Module', labelId: 'Modul Training', icon: 'books', desc: 'Online or offline module from the Module Library. Completion follows the module: post-test passed, or attended (+ post-test) for classroom training.' },
  checklist:  { label: 'Checklist', labelId: 'Checklist', icon: 'check', desc: 'A task the participant ticks off, optionally with evidence (note / link), verified by a reviewer or self-confirmed.' },
  submission: { label: 'Submission', labelId: 'Tugas / Submission', icon: 'file-text', desc: 'Participant submits work (link + note); a reviewer approves or asks for revision.' },
  assessment: { label: 'Assessment', labelId: 'Penilaian', icon: 'chart-bar', desc: 'A reviewer gives a score (e.g. presentation, practical test). Passed when the score reaches the passing score.' },
  log:        { label: 'Activity Log', labelId: 'Log Aktivitas', icon: 'refresh', desc: 'Repeated activity such as mentoring or coaching sessions; done when the required number of sessions is confirmed.' },
};
export const VERIFIERS = { self: 'Participant (self-confirm)', atasan: 'Direct supervisor', pic: 'Program PIC' };
export const VERIFIERS_ID = { self: 'Konfirmasi sendiri', atasan: 'Atasan langsung', pic: 'PIC program' };
export const STAGE_MODES = {
  flat: { label: 'Single checklist', desc: 'No stages — one list of items. E.g. onboarding.' },
  time: { label: 'By schedule', desc: 'Stages open on set days from the participant\'s start. E.g. month 1 orientation, month 2–4 rotation.' },
  condition: { label: 'By requirements (levelling)', desc: 'Participants move to the next stage when its requirements are met (and approved). E.g. courier levels.' },
};
export const TIME_MODES = { rolling: 'Rolling — each participant starts when enrolled', batch: 'Batch — everyone starts on the same date', ongoing: 'Ongoing — no end date' };
export const ENROLL_MODES = { rule: 'Automatic by rule (job, level, division, location)', manual: 'Chosen by admin (search / upload NIK)', self: 'Participants register themselves' };
export const DEFAULT_PASSING = 70;

const rid = p => p + Math.random().toString(36).slice(2, 8);
export const todayISO = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // WIB
export const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };
export const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5);
export const enrollId = (programId, nik) => `${programId}__${nik}`;

export function newProgram() {
  return {
    nama: '', deskripsi: '', status: 'draft',
    stageMode: 'flat', tahapLabel: 'Stage', allowDown: false,
    timeMode: 'rolling', startDate: '', endDate: '',
    enroll: { mode: 'manual', rule: { jabatan: [], level: [], divisi: [], lokasi: [] }, selfApproval: true },
    roles: { picEmails: [], approver: 'pic' }, // approver naik tahap: 'atasan' | 'pic' | 'auto'
    stages: [newStage('Main')],
  };
}
export function newStage(nama = '') { return { id: rid('s'), nama, deskripsi: '', openDay: 0, minDays: 0, items: [] }; }
export function newItem(tipe = 'checklist') {
  return { id: rid('i'), tipe, judul: '', deskripsi: '', wajib: true, bobot: 1, moduleId: '', offline: { needPostTest: true, autoRoster: true },
    verifier: tipe === 'checklist' ? 'atasan' : tipe === 'module' ? 'auto' : 'pic', butuhBukti: false, openDay: 0, dueDay: 0, prereq: [], passing: null, skorMaks: 100, minSesi: 1 };
}
/** Normalisasi supaya program lama/tidak lengkap tetap aman dibaca. */
export function normProgram(p) {
  const d = newProgram();
  const o = { ...d, ...(p || {}), enroll: { ...d.enroll, ...(p?.enroll || {}), rule: { ...d.enroll.rule, ...(p?.enroll?.rule || {}) } }, roles: { ...d.roles, ...(p?.roles || {}) } };
  o.stages = (p?.stages?.length ? p.stages : d.stages).map(s => ({ ...newStage(), ...s, items: (s.items || []).map(i => ({ ...newItem(i.tipe), ...i, offline: { ...newItem().offline, ...(i.offline || {}) } })) }));
  if (o.stageMode === 'flat') o.stages = o.stages.slice(0, 1);
  return o;
}

/** Apakah karyawan memenuhi aturan pendaftaran otomatis program. Daftar kosong = semua. */
export function matchesRule(emp, rule) {
  const inList = (list, v) => !list?.length || list.some(x => String(x).trim().toLowerCase() === String(v || '').trim().toLowerCase());
  return inList(rule?.jabatan, emp.jabatan) && inList(rule?.level, emp.level) && inList(rule?.divisi, emp.divisi) && inList(rule?.lokasi, emp.lokasi);
}
export const isActiveEmp = e => (e.status || 'Aktif') === 'Aktif' && !(e.tanggalResign && e.tanggalResign <= todayISO());

/** Email yang boleh melihat & meninjau peserta: atasan langsung + PIC program. */
export function viewerEmailsFor(emp, program, empByNik) {
  const out = new Set((program.roles?.picEmails || []).map(x => String(x).toLowerCase()));
  const at = emp.atasanNik && empByNik[emp.atasanNik];
  if (at?.email) out.add(String(at.email).toLowerCase());
  return [...out].filter(Boolean);
}
export function newEnrollment(program, programId, emp, empByNik, startDate, status = 'active', by = '') {
  const p = normProgram(program);
  const start = startDate || (p.timeMode === 'batch' && p.startDate ? p.startDate : todayISO());
  return {
    programId, nik: emp.nik, nama: emp.nama || '', email: String(emp.email || '').toLowerCase(), jabatan: emp.jabatan || '', level: emp.level || '', divisi: emp.divisi || '', lokasi: emp.lokasi || '',
    atasanNik: emp.atasanNik || '', atasanEmail: String(empByNik?.[emp.atasanNik]?.email || '').toLowerCase(), stageId: p.stages[0].id, stageStart: start, startDate: start, status,
    history: [{ aksi: status === 'pending' ? 'daftar' : 'masuk', stageId: p.stages[0].id, at: todayISO(), by }],
    viewerEmails: viewerEmailsFor(emp, p, empByNik),
  };
}

/* ---------- status item ---------- */
export const ST = { LOCKED: 'locked', TODO: 'todo', PROGRESS: 'progress', REVIEW: 'review', REVISE: 'revise', DONE: 'done', FAILED: 'failed' };
export const ST_LABEL_ID = { locked: 'Terkunci', todo: 'Belum dimulai', progress: 'Berjalan', review: 'Menunggu ditinjau', revise: 'Perlu revisi', done: 'Selesai', failed: 'Belum lulus' };
export const ST_LABEL = { locked: 'Locked', todo: 'Not started', progress: 'In progress', review: 'Awaiting review', revise: 'Needs revision', done: 'Done', failed: 'Not passed' };

/**
 * Konteks data LMS untuk satu peserta: { attempts[], rosterTids:Set, attendance:{trainingId:Set(sesiKe)}, sessions:{trainingId:n}, modules:{id:module} }
 * records: programRecords milik peserta (enrollId).
 */
export function itemStatus(item, rec, ctx, en) {
  const mine = rec.filter(r => r.itemId === item.id);
  const last = [...mine].sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')) || ((a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0))).pop();
  const pass = item.passing ?? DEFAULT_PASSING;
  switch (item.tipe) {
    case 'module': {
      const m = ctx.modules[item.moduleId];
      if (!m) return { st: ST.TODO, note: 'Module not found' };
      const myAtt = ctx.attempts.filter(a => a.moduleId === item.moduleId);
      const best = myAtt.reduce((b, a) => (a.score == null ? b : Math.max(b, Number(a.score) || 0)), -1);
      const waiting = best < 0 && myAtt.some(a => a.score == null && a.evaluasi === 'assignment');
      if ((m.mode || 'online') === 'online') {
        if (waiting) return { st: ST.PROGRESS, note: 'Assignment submitted · waiting for grading' };
        if (best < 0 && myAtt.some(a => a.score == null)) return { st: ST.DONE, note: 'Completed' }; // modul tanpa post-test
        if (best >= pass) return { st: ST.DONE, score: best, note: `Post-test ${best}` };
        if (best >= 0) return { st: ST.FAILED, score: best, note: `Post-test ${best} (< ${pass})` };
        return { st: ctx.progress?.[item.moduleId] ? ST.PROGRESS : ST.TODO };
      }
      const reg = ctx.rosterTids.has(item.moduleId);
      const R = o => ({ registered: reg, ...o });
      const nSes = ctx.sessions[item.moduleId] || 0, att = ctx.attendance[item.moduleId]?.size || 0;
      const attended = nSes ? att >= nSes : att > 0;
      if (attended && (!item.offline?.needPostTest || best >= pass)) return R({ st: ST.DONE, score: best >= 0 ? best : null, note: best >= 0 ? `Attended · post-test ${best}` : 'Attended' });
      if (attended && best >= 0) return R({ st: ST.FAILED, score: best, note: `Attended · post-test ${best} (< ${pass})` });
      if (attended) return R({ st: ST.PROGRESS, note: waiting ? 'Attended · assignment waiting for grading' : 'Attended · post-test pending' });
      if (att) return R({ st: ST.PROGRESS, note: `Attended ${att}/${nSes || '?'} sessions` });
      return R({ st: reg ? ST.PROGRESS : ST.TODO, note: reg ? 'Registered' : 'Not registered yet' });
    }
    case 'checklist': case 'submission': {
      if (!last) return { st: ST.TODO };
      if (last.status === 'approved' || last.status === 'done') return { st: ST.DONE, at: last.reviewedAt || last.at };
      if (last.status === 'rejected') return { st: ST.REVISE, note: last.reviewNote || '' };
      return { st: ST.REVIEW };
    }
    case 'assessment': {
      if (!last) return { st: ST.TODO };
      const v = Number(last.nilai);
      return v >= (item.passing ?? (item.skorMaks <= 5 ? 3 : DEFAULT_PASSING)) ? { st: ST.DONE, score: v } : { st: ST.FAILED, score: v };
    }
    case 'log': {
      const ok = mine.filter(r => r.status === 'approved' || r.status === 'done').length, wait = mine.filter(r => r.status === 'submitted').length;
      const need = Math.max(1, Number(item.minSesi) || 1);
      if (ok >= need) return { st: ST.DONE, count: ok, need };
      return { st: ok || wait ? (wait ? ST.REVIEW : ST.PROGRESS) : ST.TODO, count: ok, need, waiting: wait };
    }
  }
  return { st: ST.TODO };
}

/** Indeks tahap yang sedang dijalani peserta. Mode jadwal: dihitung dari hari sejak mulai. */
export function currentStageIdx(program, en, today = todayISO()) {
  const p = normProgram(program);
  if (p.stageMode === 'time') {
    const day = daysBetween(en.startDate || en.stageStart || today, today);
    let idx = 0; p.stages.forEach((s, i) => { if (day >= (Number(s.openDay) || 0)) idx = i; }); return idx;
  }
  if (p.stageMode === 'condition') { const i = p.stages.findIndex(s => s.id === en.stageId); return i < 0 ? 0 : i; }
  return 0;
}

/**
 * Hitung seluruh status peserta: per tahap & per item (termasuk terkunci, tenggat, terlambat).
 * → { stages:[{ stage, idx, state:'done'|'current'|'open'|'locked', items:[{ item, ...status, open, due, overdue }], wajib, wajibDone }], cur, progress, ready, complete }
 */
export function computeEnrollment(program, en, rec, ctx, today = todayISO()) {
  const p = normProgram(program);
  const cur = currentStageIdx(p, en, today);
  const out = p.stages.map((s, idx) => {
    // awal hitungan hari per tahap
    const base = p.stageMode === 'condition' ? (idx === cur ? en.stageStart : null) : (en.startDate || en.stageStart);
    const stageOpen = p.stageMode === 'flat' ? true : p.stageMode === 'time' ? idx <= cur : idx <= cur;
    const pastStage = p.stageMode === 'condition' && idx < cur;
    const doneIds = new Set();
    const items = s.items.map(it => ({ it }));
    // dua lintasan supaya prasyarat terbaca
    for (let pass = 0; pass < 2; pass++) items.forEach(o => {
      const it = o.it;
      const s1 = itemStatus(it, rec, ctx, en);
      const openOn = base ? addDays(base, (p.stageMode === 'time' ? Number(s.openDay) || 0 : 0) + (Number(it.openDay) || 0)) : null;
      const dueOn = base && Number(it.dueDay) > 0 ? addDays(base, (p.stageMode === 'time' ? Number(s.openDay) || 0 : 0) + Number(it.dueDay)) : null;
      const prereqOk = (it.prereq || []).every(id => doneIds.has(id));
      let st = s1.st;
      const locked = !stageOpen || (openOn && today < openOn) || !prereqOk;
      if (locked && st !== ST.DONE) st = ST.LOCKED;
      if (pastStage && st !== ST.DONE) st = s1.st; // tahap yang sudah dilewati: tampilkan status apa adanya
      if (st === ST.DONE) doneIds.add(it.id);
      Object.assign(o, s1, { item: it, st, open: openOn, due: dueOn, overdue: !!(dueOn && today > dueOn && st !== ST.DONE), lockReason: !stageOpen ? 'stage' : (openOn && today < openOn) ? 'date' : !prereqOk ? 'prereq' : '' });
    });
    const wajib = items.filter(o => o.item.wajib), wajibDone = wajib.filter(o => o.st === ST.DONE);
    return { stage: s, idx, items, wajib: wajib.length, wajibDone: wajibDone.length, allDone: wajibDone.length === wajib.length, state: idx < cur ? 'done' : idx === cur ? 'current' : 'locked' };
  });
  const cs = out[cur];
  const minOk = p.stageMode !== 'condition' || !(Number(cs.stage.minDays) > 0) || daysBetween(en.stageStart || today, today) >= Number(cs.stage.minDays);
  const ready = p.stageMode === 'condition' && cur < p.stages.length - 1 && cs.allDone && minOk;
  const allW = out.reduce((n, s) => n + s.wajib, 0), allD = out.reduce((n, s) => n + s.wajibDone, 0);
  const complete = p.stageMode === 'condition' ? (cur === p.stages.length - 1 && cs.allDone && minOk) : out.every(s => s.allDone);
  // progres: mode levelling = tahap saat ini; lainnya = seluruh item wajib
  const progress = p.stageMode === 'condition' ? (cs.wajib ? Math.round(cs.wajibDone / cs.wajib * 100) : 100) : (allW ? Math.round(allD / allW * 100) : 100);
  const overdue = out.flatMap(s => s.items).filter(o => o.overdue).length;
  return { p, stages: out, cur, progress, ready, minOk, daysInStage: daysBetween(en.stageStart || today, today), complete, overdue };
}

/** Bangun konteks LMS per peserta dari data mentah. */
export function buildCtx({ modules, attempts, roster, attendance, sessions, progress }, en, uidOfEmail = {}) {
  const email = String(en.email || '').toLowerCase(), uid = uidOfEmail[email];
  const ctx = { modules: {}, attempts: [], rosterTids: new Set(), attendance: {}, sessions: {}, progress: {} };
  (modules || []).forEach(m => ctx.modules[m.id || m._id] = m);
  ctx.attempts = (attempts || []).filter(a => (a.nik && a.nik === en.nik) || (email && String(a.email || '').toLowerCase() === email) || (uid && a.uid === uid));
  (roster || []).forEach(r => { if (r.nik === en.nik) ctx.rosterTids.add(r.trainingId); });
  (attendance || []).forEach(a => { if (a.nik === en.nik) (ctx.attendance[a.trainingId] = ctx.attendance[a.trainingId] || new Set()).add(String(a.sesiKe)); });
  (sessions || []).forEach(s => { ctx.sessions[s.trainingId] = (ctx.sessions[s.trainingId] || 0) + 1; });
  (progress || []).forEach(pr => { if ((uid && pr.uid === uid) || (email && String(pr.email || '').toLowerCase() === email)) ctx.progress[pr.moduleId] = true; });
  return ctx;
}

/** Siapa yang menyetujui naik tahap untuk peserta ini. */
export function canApproveMove(program, en, myEmail, isAdmin, empByNik) {
  if (isAdmin) return true;
  const p = normProgram(program); const me = String(myEmail || '').toLowerCase();
  if (p.roles.approver === 'pic') return (p.roles.picEmails || []).map(x => x.toLowerCase()).includes(me);
  if (p.roles.approver === 'atasan') return atasanOf(en, empByNik) === me;
  return false;
}
/** Siapa yang meninjau item (checklist/submission/log/assessment). */
export function canReviewItem(item, program, en, myEmail, isAdmin, empByNik) {
  if (isAdmin) return true;
  const me = String(myEmail || '').toLowerCase(), p = normProgram(program);
  if (item.verifier === 'pic') return (p.roles.picEmails || []).map(x => x.toLowerCase()).includes(me);
  if (item.verifier === 'atasan') return atasanOf(en, empByNik) === me;
  return false;
}
const atasanOf = (en, empByNik) => String(en.atasanEmail || empByNik?.[en.atasanNik]?.email || '').toLowerCase();
/** Email peninjau sebuah item untuk peserta ini (disimpan di record supaya badge 'Perlu Ditinjau' tepat). */
export function reviewersFor(item, program, en) {
  const p = normProgram(program);
  if (item.verifier === 'atasan') return [String(en.atasanEmail || '').toLowerCase()].filter(Boolean);
  if (item.verifier === 'pic') return (p.roles.picEmails || []).map(x => String(x).toLowerCase());
  return [];
}
