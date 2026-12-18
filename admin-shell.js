// Sidebar navigasi LMS untuk SEMUA role (admin, trainer, trainee) — menunya menyesuaikan role.
// Dipasang dengan: <script type="module" src="./admin-shell.js?v=..."></script> sebelum </body>.
// Sama seperti sidebar TMS: isi menu disimpan di sessionStorage (lmsNavCache) dan dipasang lebih dulu oleh
// skrip inline di awal <body> (lihat lms-shell-early), jadi pindah halaman tidak berkedip.
// Admin harus lolos DUA cek: profil users/{uid}.role === 'admin' DAN email ada di whitelist admins.

import { db, onAuth } from './firebase-shared.js?v=20261204b';
import { SHELL_CSS, sidebarHtml, appsFor } from './nav-shell.js?v=20261218e';
import { doc, getDoc, collection, getDocs, query, where, limit } from "./fb/firebase-firestore.js?v=20261204a";

const CACHE_KEY = 'lmsNavCache';

const CSS = SHELL_CSS;

const here = () => location.pathname.split('/').pop() || 'index.html';

function navFor(role, { nApproval = 0, nSubmissions = 0, prog = {} } = {}) {
  if (role === 'admin') return [
    { group: 'Overview', items: [{ href: 'index.html', icon: 'home', label: 'Home' }] },
    { group: 'Content', items: [
      { href: 'admin-approval.html', icon: 'check', label: 'Module Approval', badge: nApproval },
      { href: 'admin-trainings.html', icon: 'layout-grid', label: 'All Trainings' },
      { href: 'trainer-create-module.html', icon: 'plus', label: 'Create Module' },
      { href: 'trainee-library.html', icon: 'books', label: 'Module Library' },
    ] },
    { group: 'Programs', items: [
      { href: 'program-builder.html', icon: 'layout-grid', label: 'Program Builder' },
      { href: 'program-monitor.html', icon: 'users', label: 'Program Monitoring' },
      { href: 'program-review.html', icon: 'check', label: 'To Review', badge: prog.nReview },
      ...(prog.mine ? [{ href: 'my-programs.html', icon: 'books', label: 'My Programs' }] : []),
    ] },
    { group: 'People', items: [
      { href: 'admin-users.html', icon: 'users', label: 'Manage Users' },
      { href: 'admin-trainer.html', icon: 'user-check', label: 'Manage Trainers' },
      { href: 'trainer-submissions.html', icon: 'file-text', label: 'Grade Submissions', badge: nSubmissions },
    ] },
    { group: 'Reports', items: [
      { href: 'trainer-analytics.html', icon: 'chart-bar', label: 'Module Analytics' },
      { href: 'training-dashboard-v2.html', icon: 'chart-bar', label: 'Training Dashboard' },
    ] },
  ];
  if (role === 'trainer') return [
    { group: 'Overview', items: [{ href: 'index.html', icon: 'home', label: 'Home' }] },
    { group: 'Content', items: [
      { href: 'trainer-create-module.html', icon: 'plus', label: 'Create Module' },
      { href: 'trainee-library.html', icon: 'books', label: 'Module Library' },
    ] },
    { group: 'Review', items: [
      { href: 'trainer-submissions.html', icon: 'file-text', label: 'Grade Submissions', badge: nSubmissions },
      { href: 'trainer-analytics.html', icon: 'chart-bar', label: 'Module Analytics' },
    ] },
    { group: 'Programs', items: [
      ...(prog.mine ? [{ href: 'my-programs.html', icon: 'books', label: 'My Programs' }] : []),
      ...(prog.reviewer ? [{ href: 'program-review.html', icon: 'check', label: 'To Review', badge: prog.nReview }] : []),
    ] },
  ];
  // trainee: halaman trainee berbahasa Indonesia
  return [
    { group: 'Belajar', items: [
      { href: 'index.html', icon: 'home', label: 'Beranda' },
      { href: 'trainee-library.html', icon: 'books', label: 'Library Modul' },
      ...(prog.mine ? [{ href: 'my-programs.html', icon: 'layout-grid', label: 'Program Saya' }] : []),
      ...(prog.reviewer ? [{ href: 'program-review.html', icon: 'check', label: 'Perlu Ditinjau', badge: prog.nReview }] : []),
    ] },
  ];
}

function render(nav, roleLabel, ctx = {}) {
  const inner = sidebarHtml({ app: 'lms', roleLabel, nav, apps: ctx.apps, user: ctx.user, root: '', lang: ctx.lang || 'en' });
  const sig = String(inner.length) + ':' + inner.slice(-200);
  const html = `<nav class="admin-sidebar" aria-label="LMS menu">${inner}</nav>`;
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ html, css: CSS, sig })); } catch {}
  { let st = document.getElementById('lms-shell-css'); if (!st) { st = document.createElement('style'); st.id = 'lms-shell-css'; document.head.appendChild(st); } if (st.textContent !== CSS) st.textContent = CSS; } // CSS dari cache bisa versi lama → selalu disamakan
  let aside = document.querySelector('.admin-sidebar');
  if (!aside) { aside = document.createElement('nav'); aside.className = 'admin-sidebar'; aside.setAttribute('aria-label', 'LMS menu'); document.body.prepend(aside); }
  // sidebar dari cache dipertahankan; isinya hanya diganti kalau menu berubah (tanpa kedip, lensa animasi tetap)
  if (aside.dataset.sig !== sig) {
    const lens = aside.querySelector(':scope > .lens');
    aside.innerHTML = inner; aside.dataset.sig = sig;
    if (lens) aside.prepend(lens);
  }
  const cur = here();
  aside.querySelectorAll('a.as-item').forEach(a => a.classList.toggle('active', a.getAttribute('href') === cur));
  document.body.classList.add('has-admin-sidebar');
}

function unrender() {
  try { sessionStorage.removeItem(CACHE_KEY); } catch {}
  document.querySelector('.admin-sidebar')?.remove();
  document.getElementById('lms-shell-css')?.remove();
  document.body.classList.remove('has-admin-sidebar');
}

const count = async (q, label) => { try { return (await getDocs(q)).size; } catch (err) { console.error('Sidebar LMS: gagal cek', label, err.code, err.message); return 0; } };

let authSeq = 0;
onAuth(async (user) => {
  const seq = ++authSeq;
  if (!user || user.isAnonymous || !user.email) { unrender(); return; }
  try {
    const email = user.email.toLowerCase();
    const [prof, wl] = await Promise.all([getDoc(doc(db, 'users', user.uid)), getDoc(doc(db, 'admins', user.email)).catch(() => null)]);
    if (seq !== authSeq) return; // sudah ganti akun selagi menunggu
    let role = prof.exists() ? prof.data().role : null;
    if (!role) return; // profil belum dibuat (halaman yang membuatnya akan memanggil ensureUserProfile)
    if (role === 'admin' && !wl?.exists()) role = 'trainee';
    // Program: menu "Program Saya" (terdaftar / ada program terbuka) & "Perlu Ditinjau" (atasan/PIC peserta)
    const progInfo = async (admin) => {
      const [mine, open, rev] = await Promise.all([
        count(query(collection(db, 'programEnroll'), where('email', '==', email), limit(1)), 'program mine'),
        admin ? 0 : count(query(collection(db, 'programs'), where('status', '==', 'active'), where('enroll.mode', '==', 'self'), limit(1)), 'program open'),
        (async () => { try { const s = await getDocs(admin ? query(collection(db, 'programRecords'), where('status', '==', 'submitted')) : query(collection(db, 'programRecords'), where('reviewers', 'array-contains', email)));
          let n = 0; s.forEach(d => { if (d.data().status === 'submitted') n++; }); return { n, any: admin || s.size > 0 }; } catch (err) { console.error('Sidebar LMS: gagal cek', 'program review', err.code, err.message); return { n: 0, any: false }; } })(),
      ]);
      const viewer = admin ? 1 : await count(query(collection(db, 'programEnroll'), where('viewerEmails', 'array-contains', email), limit(1)), 'program viewer');
      return { mine: mine > 0 || open > 0, reviewer: viewer > 0 || rev.any, nReview: rev.n };
    };
    let opts = {};
    if (role === 'admin') {
      const [nApproval, nSubmissions] = await Promise.all([
        count(query(collection(db, 'modules'), where('status', '==', 'pending_approval')), 'approval'),
        count(query(collection(db, 'submissions'), where('score', '==', null)), 'submissions'),
      ]);
      opts = { nApproval, nSubmissions, prog: await progInfo(true) };
    } else {
      opts.prog = await progInfo(false);
    }
    if (seq !== authSeq) return;
    const apps = await appsFor(email, role === 'admin');
    if (seq !== authSeq) return;
    render(navFor(role, opts), role === 'admin' ? 'Admin' : role === 'trainer' ? 'Trainer' : 'Trainee', { apps, user: { name: (prof.data().displayName || user.displayName || ''), email }, lang: role === 'trainee' ? 'id' : 'en' });
  } catch (err) { console.error('Sidebar LMS: gagal memuat', err.code, err.message); }
});
