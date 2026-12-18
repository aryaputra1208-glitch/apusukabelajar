// Sidebar navigasi Assessment Portal (tim Talent Placement & Assessment Center).
// Dipasang dengan: <script type="module" src="./ap-shell.js?v=..."></script> sebelum </body>.
// Isi menu disimpan di sessionStorage (apNavCache) dan dipasang lebih dulu oleh skrip inline di awal <body> (tanpa kedip).
// Memakai class yang sama dengan sidebar admin LMS (admin-sidebar) supaya ikut gaya glass & animasi lensa.

import { onAuth, ensureUserProfile } from '../firebase-shared.js?v=20261204b';
import { rolesFor } from './ap-data.js?v=20261208a';
import { SHELL_CSS, sidebarHtml, appsFor } from '../nav-shell.js?v=20261218e';

const CSS = SHELL_CSS;

const here = () => location.pathname.split('/').pop() || 'index.html';


function render(nav, roleLabel, ctx = {}) {
  const cur = here();
  const inner = sidebarHtml({ app: 'ap', roleLabel, nav, apps: ctx.apps, user: ctx.user, root: '../', lang: ctx.lang || 'en' });
  const sig = String(inner.length) + ':' + inner.slice(-200);
  const html = `<nav class="admin-sidebar" aria-label="Assessment Portal menu">${inner}</nav>`;
  try { sessionStorage.setItem('apNavCache', JSON.stringify({ html, css: CSS, sig })); } catch {}
  { let st = document.getElementById('ap-shell-css'); if (!st) { st = document.createElement('style'); st.id = 'ap-shell-css'; document.head.appendChild(st); } if (st.textContent !== CSS) st.textContent = CSS; } // CSS dari cache bisa versi lama → selalu disamakan
  let aside = document.querySelector('.admin-sidebar');
  // sidebar dari cache (tms-shell-early.js) dipertahankan; isinya hanya diganti kalau menu berubah — tanpa kedip
  if (!aside) { aside = document.createElement('nav'); aside.className = 'admin-sidebar'; aside.setAttribute('aria-label', 'Assessment Portal menu'); document.body.prepend(aside); }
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
  try { sessionStorage.removeItem('apNavCache'); } catch {}
  document.querySelector('.admin-sidebar')?.remove();
  document.getElementById('ap-shell-css')?.remove();
  document.body.classList.remove('has-admin-sidebar');
}

let authSeq = 0;
onAuth(async (user) => {
  const seq = ++authSeq;
  if (!user || user.isAnonymous || !user.email) { unrender(); return; }
  try {
    const profile = await ensureUserProfile(user);
    const r = await rolesFor(profile);
    if (seq !== authSeq) return;
    if (!r.tpac && !r.assessor && !r.probationer && !r.atasan) { unrender(); return; }
    const nav = [
      { group: 'Overview', items: r.tpac ? [{ href: 'index.html', icon: 'home', label: 'Dashboard' }] : [] },
      { group: 'Probation', items: r.tpac ? [{ href: 'probation.html', icon: 'user-check', label: 'Probation Monitoring' }] : [] },
      { group: 'Assessment', items: r.tpac ? [
        { href: 'potential.html', icon: 'chart-bar', label: 'Potential Assessment' },
        { href: 'batches.html', icon: 'users', label: 'Competency Assessment' },
      ] : [] },
      { group: 'Assessor Tasks', items: r.assessor ? [{ href: 'rate.html', icon: 'file-text', label: 'My Assessments' }] : [] },
      { group: 'Probation Saya', items: [
        ...(r.probationer ? [{ href: 'my-probation.html', icon: 'check', label: 'KPI Probation Saya' }] : []),
        ...(r.atasan ? [{ href: 'probation-review.html', icon: 'user-check', label: 'Validasi Probation Tim' }] : []),
      ] },
      { group: 'Data', items: r.tpac ? [{ href: 'results.html', icon: 'file-text', label: 'Results & Excel Import' }] : [] },
      { group: 'Settings', items: r.tpac ? [{ href: 'settings.html', icon: 'settings', label: 'Instruments & Settings' }] : [] },
    ];
    const apps = await appsFor(profile.email || user.email, r.admin);
    if (seq !== authSeq) return;
    render(nav, r.admin ? 'Admin' : r.tpac ? 'Talent Placement & AC' : r.assessor ? 'Assessor' : r.atasan ? 'Atasan' : 'Karyawan', { apps, user: { name: profile.displayName || user.displayName, email: profile.email || user.email }, lang: r.tpac || r.assessor ? 'en' : 'id' });
  } catch (err) { console.error('Sidebar portal: gagal memuat', err.code, err.message); }
});
