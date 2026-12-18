// Sidebar navigasi TMS — tampil untuk SEMUA user TMS, menunya menyesuaikan role:
// admin (HR/OD), atasan langsung, mentor/coach, atasan DH+ (profil tim), karyawan yang punya IDP.
// Dipasang dengan: <script type="module" src="./tms-shell.js?v=..."></script> sebelum </body>.
// Memakai class yang sama dengan sidebar admin LMS (admin-sidebar) supaya ikut gaya glass & animasi lensa.

import { db, onAuth, ensureUserProfile, isAcTeam } from '../firebase-shared.js?v=20261204b';
import { iconSvg } from '../lms-icons.js';
import { SHELL_CSS, sidebarHtml, appsFor } from '../nav-shell.js?v=20261218e';
import { collection, getDocs, query, where, limit } from "../fb/firebase-firestore.js?v=20261204a";

const CSS = SHELL_CSS;

const here = () => location.pathname.split('/').pop() || 'index.html';

async function count(q, label) {
  try { return (await getDocs(q)).size; }
  catch (err) { console.error('Sidebar TMS: gagal cek', label, err.code, err.message); return 0; }
}

function render(nav, roleLabel, ctx = {}) {
  const cur = here();
  const inner = sidebarHtml({ app: 'tms', roleLabel, nav, apps: ctx.apps, user: ctx.user, root: '../', lang: ctx.lang || 'en' });
  const sig = String(inner.length) + ':' + inner.slice(-200);
  const html = `<nav class="admin-sidebar" aria-label="TMS menu">${inner}</nav>`;
  try { sessionStorage.setItem('tmsNavCache2', JSON.stringify({ html, css: CSS, sig })); } catch {}
  { let st = document.getElementById('tms-shell-css'); if (!st) { st = document.createElement('style'); st.id = 'tms-shell-css'; document.head.appendChild(st); } if (st.textContent !== CSS) st.textContent = CSS; } // CSS dari cache bisa versi lama → selalu disamakan
  let aside = document.querySelector('.admin-sidebar');
  // sidebar dari cache (tms-shell-early.js) dipertahankan; isinya hanya diganti kalau menu berubah — tanpa kedip
  if (!aside) { aside = document.createElement('nav'); aside.className = 'admin-sidebar'; aside.setAttribute('aria-label', 'TMS menu'); document.body.prepend(aside); }
  if (aside.dataset.sig !== sig) {
    // ganti isi tanpa membuang elemen lensa animasi (dipasang lms-motion.js)
    const lens = aside.querySelector(':scope > .lens');
    aside.innerHTML = inner; aside.dataset.sig = sig;
    if (lens) aside.prepend(lens);
  }
  aside.querySelectorAll('a.as-item').forEach(a => a.classList.toggle('active', a.getAttribute('href') === cur));
  document.body.classList.add('has-admin-sidebar');
}

function unrender() {
  try { sessionStorage.removeItem('tmsNavCache2'); } catch {}
  document.querySelector('.admin-sidebar')?.remove();
  document.getElementById('tms-shell-css')?.remove();
  document.body.classList.remove('has-admin-sidebar');
}

let authSeq = 0;
onAuth(async (user) => {
  const seq = ++authSeq;
  if (!user || user.isAnonymous || !user.email) { unrender(); return; }
  try {
    const profile = await ensureUserProfile(user);
    const email = (user.email || '').toLowerCase();
    const isAdmin = profile.role === 'admin';
    const [nMentor, nPendingMine, nIdp, nPendingAll] = await Promise.all([
      // mentor = Department Head ke atas yang boleh melihat hasil PA timnya (garis atasan)
      isAdmin ? count(query(collection(db, 'developmentPlans'), where('mentorEmail', '==', email), limit(1)), 'mentor')
              : count(query(collection(db, 'assessments'), where('viewerEmails', 'array-contains', email), limit(1)), 'mentor'),
      count(query(collection(db, 'developmentPlans'), where('mentorEmail', '==', email), where('approval.status', '==', 'revision')), 'returned'),
      count(query(collection(db, 'developmentPlans'), where('email', '==', email), limit(1)), 'my-idp'),
      isAdmin ? count(query(collection(db, 'developmentPlans'), where('approval.status', '==', 'pending')), 'pending-all') : 0,
    ]);
    if (seq !== authSeq) return; // sudah ganti akun selagi menunggu
    const isAc = !isAdmin && await isAcTeam(profile); // tim Assessment Center

    const nav = [
      // urutan: lihat (Dashboard) → talenta per orang (profil, IDP) → input data → pengaturan
      { group: 'Overview', items: isAdmin ? [{ href: 'index.html', icon: 'home', label: 'Dashboard', badge: nPendingAll || '' }] : [] },
      { group: 'Talent', items: isAdmin ? [
        { href: 'profile.html', icon: 'user-check', label: 'Talent Profile' },
        { href: 'idp.html', icon: 'check', label: 'IDP' },
      ] : [] },
      { group: 'Data', items: isAdmin ? [
        { href: 'employees.html', icon: 'users', label: 'Employees' },
        { href: 'performance.html', icon: 'chart-bar', label: 'Performance Data' },
      ] : [] },
      { group: 'Settings', items: isAdmin ? [
        { href: 'competencies.html', icon: 'layout-grid', label: 'Competency Dictionary' },
        { href: 'hav-setup.html', icon: 'settings', label: 'HAV Map Setup' },
      ] : [] },
      { group: 'Reference', items: isAc ? [
        { href: 'competencies.html', icon: 'layout-grid', label: 'Competency Dictionary' },
      ] : [] },
      { group: 'Mentoring', items: nMentor ? [{ href: 'mentor-idp.html', icon: 'users', label: isAdmin ? 'My Mentees' : 'IDP', badge: nPendingMine || '' }] : [] },
      { group: 'For You', items: nIdp ? [{ href: 'my-idp.html', icon: 'file-text', label: 'IDP Saya' }] : [] },
    ];
    const roleLabel = isAdmin ? 'HR/OD (Admin)' : isAc ? 'Assessment Center' : nMentor ? 'Department Head · Mentor' : 'Employee';
    const apps = await appsFor(email, isAdmin);
    if (seq !== authSeq) return;
    render(nav, roleLabel, { apps, user: { name: profile.displayName || user.displayName, email } });
    if (isAdmin) import('./talent-chat.js?v=20261218d').then(m => m.mountTalentSearch()).catch(err => console.error('Talent Search: gagal dimuat', err));
  } catch (err) { console.error('Sidebar TMS: gagal memuat', err.code, err.message); }
});
