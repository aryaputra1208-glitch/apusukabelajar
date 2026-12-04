/* Pengganti firebase-auth (mockup): tidak ada login Google sungguhan —
   pengguna memilih akun demo dari daftar users, atau membuat akun baru. */
import { collection, getDocs, doc, setDoc, serverTimestamp } from './firebase-firestore.js?v=20261204a';

const KEY = 'mockAuthUser';
const ANON = 'mockAnonUser';
const subs = new Set();
let anon = null;
try { anon = JSON.parse(sessionStorage.getItem(ANON) || 'null'); } catch (_) {}
function stored() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } }
const current = () => anon || stored();
const asUser = u => (u ? { ...u, isAnonymous: !!u.isAnonymous, getIdToken: async () => 'mock', providerData: [] } : null);
const notify = () => { const u = asUser(current()); subs.forEach(f => { try { f(u); } catch (e) { console.error(e); } }); };
window.addEventListener('storage', e => { if (e.key === KEY) notify(); });

const auth = { get currentUser() { return asUser(current()); }, name: 'mock' };
export function getAuth() { return auth; }
export class GoogleAuthProvider { setCustomParameters() {} addScope() {} }
export class OAuthProvider { constructor(id) { this.providerId = id; } setCustomParameters() {} addScope() {} }
export function onAuthStateChanged(a, cb) { subs.add(cb); setTimeout(() => cb(asUser(current())), 0); return () => subs.delete(cb); }
export async function signOut() { anon = null; sessionStorage.removeItem(ANON); localStorage.removeItem(KEY); notify(); }
export async function signInAnonymously() {
  if (!anon) { anon = { uid: 'anon_' + Math.random().toString(36).slice(2, 12), isAnonymous: true, email: null, displayName: null, photoURL: '' }; sessionStorage.setItem(ANON, JSON.stringify(anon)); }
  notify(); return { user: asUser(anon) };
}
export async function signInWithPopup() {
  const u = await pickAccount();
  anon = null; sessionStorage.removeItem(ANON);
  localStorage.setItem(KEY, JSON.stringify(u)); notify();
  return { user: asUser(u) };
}
export const signInWithRedirect = signInWithPopup;
export async function getRedirectResult() { return null; }
export function setPersistence() { return Promise.resolve(); }
export const browserLocalPersistence = {};

const uidFor = email => 'u_' + Array.from(String(email).toLowerCase()).reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 7).toString(36).replace('-', 'n');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function pickAccount() {
  let users = [], admins = new Set(), trainers = new Set();
  try {
    const [us, ad, tr] = await Promise.all([getDocs(collection({}, 'users')), getDocs(collection({}, 'admins')), getDocs(collection({}, 'trainers'))]);
    us.forEach(d => users.push({ uid: d.id, ...d.data() })); ad.forEach(d => admins.add(d.id.toLowerCase())); tr.forEach(d => trainers.add(d.id.toLowerCase()));
  } catch (e) { console.warn('Daftar akun demo tidak bisa dimuat:', e.message); }
  const roleOf = u => u.role || (admins.has(String(u.email).toLowerCase()) ? 'admin' : trainers.has(String(u.email).toLowerCase()) ? 'trainer' : 'trainee');
  users = users.filter(u => u.email).sort((a, b) => ['admin', 'trainer', 'trainee'].indexOf(roleOf(a)) - ['admin', 'trainer', 'trainee'].indexOf(roleOf(b)) || String(a.displayName || a.email).localeCompare(String(b.displayName || b.email)));
  return new Promise((resolve, reject) => {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(20,20,20,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif';
    const badge = r => `<span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:${r === 'admin' ? '#FCE7F1;color:#E6007A' : r === 'trainer' ? '#DBEAFE;color:#1D4ED8' : '#F1F1EF;color:#6B6B6B'}">${r === 'admin' ? 'Admin' : r === 'trainer' ? 'Trainer' : 'Karyawan'}</span>`;
    ov.innerHTML = `<div style="background:#fff;border-radius:16px;width:min(460px,100%);max-height:88vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.25);overflow:hidden">
      <div style="padding:18px 20px 10px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">Pilih Akun Demo</b><button data-x style="border:0;background:none;font-size:18px;cursor:pointer;color:#888">✕</button></div>
        <p style="margin:6px 0 10px;font-size:12.5px;color:#6B6B6B">Ini versi mockup — tidak ada login sungguhan. Pilih akun untuk melihat tampilan sesuai perannya.</p>
        ${users.length > 6 ? '<input data-q placeholder="Cari nama / email…" style="width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #E5E3DC;border-radius:10px;font:inherit;font-size:13px">' : ''}</div>
      <div data-list style="overflow:auto;padding:0 12px;flex:1">${users.length ? users.map((u, i) => `<button data-i="${i}" style="display:flex;width:100%;align-items:center;gap:10px;padding:10px;border:0;background:none;border-radius:10px;cursor:pointer;text-align:left;font:inherit"><span style="width:32px;height:32px;border-radius:99px;background:#FCE7F1;color:#E6007A;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:13px;flex:0 0 auto">${esc((u.displayName || u.email)[0].toUpperCase())}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px">${esc(u.displayName || u.email)}</b><span style="font-size:12px;color:#888">${esc(u.email)}</span></span>${badge(roleOf(u))}</button>`).join('') : '<p style="font-size:13px;color:#888;padding:8px">Belum ada akun. Buat akun pertama di bawah — akun pertama otomatis menjadi Admin.</p>'}</div>
      <form data-new style="padding:12px 20px 18px;border-top:1px solid #EEE"><div style="font-size:12px;font-weight:700;color:#6B6B6B;margin-bottom:6px">Masuk dengan akun baru</div>
        <div style="display:flex;gap:8px"><input data-n required placeholder="Nama" style="flex:1;min-width:0;margin:0;height:40px;box-sizing:border-box;padding:9px 12px;border:1px solid #E5E3DC;border-radius:10px;font:inherit;font-size:13px"><input data-e required type="email" placeholder="Email" style="flex:1.3;min-width:0;margin:0;height:40px;box-sizing:border-box;padding:9px 12px;border:1px solid #E5E3DC;border-radius:10px;font:inherit;font-size:13px"></div>
        <button type="submit" style="margin-top:8px;width:100%;padding:10px;border:0;border-radius:10px;background:#E6007A;color:#fff;font-weight:700;font:inherit;cursor:pointer">Masuk</button></form></div>`;
    document.body.appendChild(ov);
    ov.querySelectorAll('[data-i]').forEach(b => { b.onmouseenter = () => b.style.background = '#F7F6F2'; b.onmouseleave = () => b.style.background = 'none'; });
    const close = () => ov.remove();
    ov.querySelector('[data-x]').onclick = () => { close(); const e = new Error('Login dibatalkan'); e.code = 'auth/popup-closed-by-user'; reject(e); };
    const q = ov.querySelector('[data-q]'); if (q) q.oninput = () => { const t = q.value.toLowerCase(); ov.querySelectorAll('[data-i]').forEach(b => { b.style.display = b.textContent.toLowerCase().includes(t) ? '' : 'none'; }); };
    ov.querySelector('[data-list]').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const u = users[Number(b.dataset.i)]; close(); resolve({ uid: u.uid, email: u.email, displayName: u.displayName || '', photoURL: u.photoURL || '' }); };
    ov.querySelector('[data-new]').onsubmit = async e => {
      e.preventDefault(); const email = ov.querySelector('[data-e]').value.trim().toLowerCase(), name = ov.querySelector('[data-n]').value.trim();
      const exist = users.find(u => String(u.email).toLowerCase() === email);
      if (!exist && !admins.size) { try { await setDoc(doc({}, 'admins', email), { nama: name, createdAt: serverTimestamp() }); } catch (_) {} }
      close(); resolve(exist ? { uid: exist.uid, email: exist.email, displayName: exist.displayName || name, photoURL: '' } : { uid: uidFor(email), email, displayName: name, photoURL: '' });
    };
  });
}
