/* Aksi tulis bersama untuk Program (dipakai Monitoring, Perlu Ditinjau, Program Saya). */
import { db } from './firebase-shared.js';
import { collection, getDocs, doc, addDoc, updateDoc, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { normProgram, todayISO, enrollId } from './program-engine.js?v=20261202a';

/** Pindah peserta ke tahap lain (naik/turun/manual). Kalau tahap terakhir sudah tuntas → status completed. */
export async function moveStage(program, en, toIdx, by, catatan = '', aksi = 'naik') {
  const p = normProgram(program); const s = p.stages[toIdx]; if (!s) throw new Error('Stage not found');
  const history = [...(en.history || []), { aksi, stageId: s.id, at: todayISO(), by, catatan }];
  const upd = { stageId: s.id, stageStart: todayISO(), history, status: 'active', updatedAt: serverTimestamp() };
  await updateDoc(doc(db, 'programEnroll', enrollId(en.programId, en.nik)), upd);
  Object.assign(en, upd);
  await autoRoster(p, en, toIdx).catch(err => console.warn('Auto-roster dilewati:', err.code || err.message));
  return en;
}
export async function setStatus(en, status, by, catatan = '') {
  const history = [...(en.history || []), { aksi: status, stageId: en.stageId, at: todayISO(), by, catatan }];
  const upd = { status, history, updatedAt: serverTimestamp(), ...(status === 'completed' ? { completedAt: todayISO() } : {}) };
  await updateDoc(doc(db, 'programEnroll', enrollId(en.programId, en.nik)), upd);
  Object.assign(en, upd); return en;
}
/** Daftarkan peserta ke roster kelas offline di tahap ini (item modul offline dengan autoRoster). Butuh hak admin/trainer. */
export async function autoRoster(program, en, stageIdx, rosterCache) {
  const p = normProgram(program); const s = p.stages[stageIdx]; if (!s) return 0;
  const items = s.items.filter(i => i.tipe === 'module' && i.moduleId && i.modMode === 'offline' && i.offline?.autoRoster);
  let n = 0;
  for (const it of items) {
    let has;
    if (rosterCache) has = rosterCache.some(r => r.trainingId === it.moduleId && r.nik === en.nik);
    else { const q = await getDocs(query(collection(db, 'roster'), where('trainingId', '==', it.moduleId), where('nik', '==', en.nik))); has = !q.empty; }
    if (has) continue;
    const r = { trainingId: it.moduleId, nik: en.nik, nama: en.nama || '', divisi: en.divisi || '', departemen: '', jabatan: en.jabatan || '', level: en.level || '', sumber: 'program', programId: en.programId };
    await addDoc(collection(db, 'roster'), r); rosterCache?.push(r); n++;
  }
  return n;
}
