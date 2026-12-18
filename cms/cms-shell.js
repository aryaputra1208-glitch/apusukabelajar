// Sidebar navigasi CMS (Competency Management System) — KHUSUS admin.
// Dipasang dengan: <script type="module" src="./cms-shell.js?v=..."></script> sebelum </body>.
// Isi menu disimpan di sessionStorage (cmsNavCache) dan dipasang lebih dulu oleh skrip inline di awal <body> (tanpa kedip).
// Memakai class yang sama dengan sidebar admin LMS (admin-sidebar) supaya ikut gaya glass & animasi lensa.

import { db, onAuth, ensureUserProfile, isCmsTeam } from '../firebase-shared.js?v=20261204b';
import { SHELL_CSS, sidebarHtml, appsFor } from '../nav-shell.js?v=20261218e';

const CSS = SHELL_CSS;

const here = () => location.pathname.split('/').pop() || 'index.html';


function render(nav, roleLabel, ctx = {}) {
  const cur = here();
  const inner = sidebarHtml({ app: 'cms', roleLabel, nav, apps: ctx.apps, user: ctx.user, root: '../', lang: ctx.lang || 'en' });
  const sig = String(inner.length) + ':' + inner.slice(-200);
  const html = `<nav class="admin-sidebar" aria-label="CMS menu">${inner}</nav>`;
  try { sessionStorage.setItem('cmsNavCache', JSON.stringify({ html, css: CSS, sig })); } catch {}
  { let st = document.getElementById('cms-shell-css'); if (!st) { st = document.createElement('style'); st.id = 'cms-shell-css'; document.head.appendChild(st); } if (st.textContent !== CSS) st.textContent = CSS; } // CSS dari cache bisa versi lama → selalu disamakan
  let aside = document.querySelector('.admin-sidebar');
  // sidebar dari cache (tms-shell-early.js) dipertahankan; isinya hanya diganti kalau menu berubah — tanpa kedip
  if (!aside) { aside = document.createElement('nav'); aside.className = 'admin-sidebar'; aside.setAttribute('aria-label', 'CMS menu'); document.body.prepend(aside); }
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
  try { sessionStorage.removeItem('cmsNavCache'); } catch {}
  document.querySelector('.admin-sidebar')?.remove();
  document.getElementById('cms-shell-css')?.remove();
  document.body.classList.remove('has-admin-sidebar');
}

let authSeq = 0;
onAuth(async (user) => {
  const seq = ++authSeq;
  if (!user || user.isAnonymous || !user.email) { unrender(); return; }
  try {
    const profile = await ensureUserProfile(user);
    if (seq !== authSeq) return;
    if (profile.role !== 'admin' && !(await isCmsTeam(profile))) { unrender(); return; } // CMS: admin & tim Competency Management
    const nav = [
      { group: 'Overview', items: [{ href: 'index.html', icon: 'home', label: 'Dashboard' }] },
      { group: 'Setup', items: [
        { href: 'dictionary.html', icon: 'books', label: 'Technical Competencies' },
        { href: 'job-families.html', icon: 'layout-grid', label: 'Job Families' },
        { href: 'matrix.html', icon: 'check', label: 'Competency Matrix' },
      ] },
      { group: 'Assessment', items: [{ href: 'assessment.html', icon: 'file-text', label: 'Input Assessment' }] },
      { group: 'Results', items: [{ href: 'coverage.html', icon: 'user-check', label: 'Employee Profiles' }] },
      { group: 'Settings', items: [{ href: 'assessment-settings.html', icon: 'settings', label: 'Assessment Settings' }] },
    ];
    const apps = await appsFor(user.email, profile.role === 'admin');
    if (seq !== authSeq) return;
    render(nav, profile.role === 'admin' ? 'Admin' : 'Competency Management', { apps, user: { name: profile.displayName || user.displayName, email: user.email } });
  } catch (err) { console.error('Sidebar CMS: gagal memuat', err.code, err.message); }
});
