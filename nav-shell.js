// Bagian bersama untuk sidebar LMS, TMS, CMS dan Assessment Portal:
//  - app switcher di kepala sidebar (pindah antar aplikasi, urutan selalu sama)
//  - akun (nama, email, logout) di kaki sidebar; topbar disembunyikan di desktop
// Dipakai oleh admin-shell.js, tms/tms-shell.js, cms/cms-shell.js, ap/ap-shell.js.

import { db, logout, isAcTeam, isCmsTeam } from './firebase-shared.js?v=20261204b';
import { iconSvg } from './lms-icons.js?v=20261218a';
import { collection, getDocs, query, where, limit } from './fb/firebase-firestore.js?v=20261204a';

/** urutan tetap di semua aplikasi */
export const APPS = [
  { key: 'lms', name: 'LMS', desc: 'Learning & training', ab: 'L' },
  { key: 'tms', name: 'TMS', desc: 'Talent management', ab: 'T' },
  { key: 'cms', name: 'CMS', desc: 'Technical competency', ab: 'C' },
  { key: 'ap', name: 'Assessment Portal', short: 'Assessment', desc: 'Assessment & probation', ab: 'A' },
];

export const SHELL_CSS = `
  body.has-admin-sidebar { padding-left: 232px; }
  .admin-sidebar { position: fixed; top: 0; left: 0; bottom: 0; width: 232px; background: var(--surface); border-right: 1px solid var(--border); padding: 0; overflow: hidden; z-index: 40; box-sizing: border-box; display: flex; flex-direction: column; }
  .admin-sidebar .as-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 12px 12px; scrollbar-width: thin; scrollbar-color: transparent transparent; }
  .admin-sidebar .as-scroll:hover { scrollbar-color: rgba(0,0,0,.18) transparent; }
  .admin-sidebar .as-scroll::-webkit-scrollbar { width: 6px; } .admin-sidebar .as-scroll::-webkit-scrollbar-track { background: transparent; }
  .admin-sidebar .as-scroll::-webkit-scrollbar-thumb { background: transparent; border-radius: 99px; } .admin-sidebar .as-scroll:hover::-webkit-scrollbar-thumb { background: rgba(0,0,0,.18); }
  .admin-sidebar .as-switch { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border: 0; background: none; border-radius: 12px; cursor: pointer; text-align: left; font: inherit; color: inherit; }
  .admin-sidebar .as-switch:hover, .admin-sidebar .as-switch[aria-expanded="true"] { background: var(--surface-2); }
  .admin-sidebar .as-switch[disabled] { cursor: default; background: none; }
  .admin-sidebar .as-mark { width: 34px; height: 34px; border-radius: 10px; background: var(--pink); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; font-family: var(--font-display); flex-shrink: 0; }
  .admin-sidebar .as-name { flex: 1; min-width: 0; line-height: 1.2; }
  .admin-sidebar .as-name b { display: block; font-family: var(--font-display); font-size: 15px; color: var(--pink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .admin-sidebar .as-name small { display: block; font-size: 11px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .admin-sidebar .as-switch > svg { color: var(--text-3); flex-shrink: 0; }
  .admin-sidebar .as-apps { display: none; margin: 4px 0 6px; padding: 6px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
  .admin-sidebar .as-apps.open { display: block; }
  .admin-sidebar .as-apps .as-ah { font-size: 10.5px; font-weight: 700; color: var(--text-3); padding: 4px 6px 6px; }
  .admin-sidebar a.as-app { display: flex; align-items: center; gap: 10px; padding: 7px 6px; border-radius: 9px; text-decoration: none; color: var(--text); }
  .admin-sidebar a.as-app:hover { background: var(--surface-2); }
  .admin-sidebar a.as-app .as-am { width: 28px; height: 28px; border-radius: 8px; background: var(--pink-bg); color: var(--pink-dark); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; flex-shrink: 0; }
  .admin-sidebar a.as-app.cur .as-am { background: var(--pink); color: #fff; }
  .admin-sidebar a.as-app b { display: block; font-size: 13px; } .admin-sidebar a.as-app small { display: block; font-size: 11px; color: var(--text-3); }
  .admin-sidebar a.as-app .as-here { margin-left: auto; color: var(--pink); }
  .admin-sidebar .as-group { font-size: 11px; font-weight: 700; color: var(--text-3); margin: 16px 10px 6px; }
  .admin-sidebar a.as-item { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: var(--r-control); color: var(--text-2); font-size: 13px; font-weight: 500; text-decoration: none; margin-bottom: 2px; }
  .admin-sidebar a.as-item:hover { background: var(--surface-2); }
  .admin-sidebar a.as-item.active { background: var(--pink-bg); color: var(--pink-dark); font-weight: 700; }
  .admin-sidebar .as-badge { margin-left: auto; background: var(--red-bg); color: var(--red); font-size: 11px; font-weight: 700; border-radius: var(--r-pill); padding: 1px 7px; }
  .admin-sidebar .as-foot { flex-shrink: 0; display: flex; align-items: center; gap: 10px; padding: 12px 18px 14px; border-top: 1px solid var(--border); }
  .admin-sidebar .as-av { width: 32px; height: 32px; border-radius: 50%; background: var(--surface-2); color: var(--text-2); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
  .admin-sidebar .as-who { flex: 1; min-width: 0; line-height: 1.25; } .admin-sidebar .as-who b { display: block; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .admin-sidebar .as-who small { display: block; font-size: 11px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .admin-sidebar .as-out { border: 0; background: none; color: var(--text-3); cursor: pointer; padding: 6px; border-radius: 8px; display: flex; } .admin-sidebar .as-out:hover { background: var(--surface-2); color: var(--red); }
  @media (min-width: 901px) { body.has-admin-sidebar .topbar { display: none !important; } }
  body.has-admin-sidebar .topbar .sidebar-logo, body.has-admin-sidebar .topbar a[href="index.html"] { display: none !important; }
  body.has-admin-sidebar .topbar > :last-child { margin-left: auto; }
  @media (max-width: 900px) { body.has-admin-sidebar .topbar .sidebar-logo, body.has-admin-sidebar .topbar a[href="index.html"] { display: flex !important; } body.has-admin-sidebar { padding-left: 0; } .admin-sidebar { display: none; } }
`;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';

/**
 * Isi sidebar. app = 'lms'|'tms'|'cms'|'ap'; root = awalan ke folder utama ('' atau '../');
 * apps = [{ key, href }] aplikasi yang boleh dibuka user ini; user = { name, email }; lang 'id' untuk halaman karyawan.
 */
export function sidebarHtml({ app, roleLabel, nav, apps = [], user = {}, root = '', lang = 'en' }) {
  const me = APPS.find(a => a.key === app);
  const list = APPS.map(a => ({ ...a, href: apps.find(x => x.key === a.key)?.href })).filter(a => a.href || a.key === app);
  const multi = list.length > 1;
  const head = `<button class="as-switch" type="button" data-as-switch aria-expanded="false" ${multi ? '' : 'disabled'} title="${multi ? (lang === 'id' ? 'Pindah aplikasi' : 'Switch app') : ''}">
      <span class="as-mark">${me.ab}</span><span class="as-name"><b>${esc(me.short || me.name)}</b><small>anteraja · ${esc(roleLabel)}</small></span>${multi ? iconSvg('selector', { size: 16 }) : ''}</button>
    ${multi ? `<div class="as-apps" data-as-apps><div class="as-ah">${lang === 'id' ? 'Aplikasi' : 'Apps'}</div>${list.map(a => `<a class="as-app ${a.key === app ? 'cur' : ''}" href="${a.key === app ? 'index.html' : esc(root + a.href)}" ${a.key === app ? 'aria-current="page"' : ''}>
      <span class="as-am">${a.ab}</span><span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>${a.key === app ? `<span class="as-here">${iconSvg('check', { size: 14 })}</span>` : ''}</a>`).join('')}</div>` : ''}`;
  const groups = nav.filter(g => g.items.length).map(g => `<div class="as-group">${g.group}</div>` + g.items.map(it =>
    `<a class="as-item" href="${it.href}">${iconSvg(it.icon, { size: 16 })}<span>${it.label}</span>${it.badge ? `<span class="as-badge">${it.badge}</span>` : ''}</a>`).join('')).join('');
  const foot = `<div class="as-foot"><span class="as-av">${esc(initials(user.name || user.email))}</span><span class="as-who"><b>${esc(user.name || user.email || '')}</b><small>${esc(user.email || '')}</small></span>
    <button class="as-out" type="button" data-as-logout data-root="${esc(root)}" title="${lang === 'id' ? 'Keluar' : 'Log Out'}" aria-label="${lang === 'id' ? 'Keluar' : 'Log Out'}">${iconSvg('logout', { size: 17 })}</button></div>`;
  return `<div class="as-scroll">${head}${groups}</div>${foot}`;
}

// klik switcher & logout — delegasi di document supaya juga jalan untuk sidebar dari cache
if (!window.__asNavWired) {
  window.__asNavWired = true;
  document.addEventListener('click', e => {
    const sw = e.target.closest('[data-as-switch]');
    if (sw && !sw.disabled) { const box = sw.parentElement.querySelector('[data-as-apps]'); const on = !box.classList.contains('open'); box.classList.toggle('open', on); sw.setAttribute('aria-expanded', String(on)); return; }
    const out = e.target.closest('[data-as-logout]');
    if (out) { out.disabled = true; Object.keys(sessionStorage).filter(k => /NavCache|navApps/.test(k)).forEach(k => sessionStorage.removeItem(k));
      Promise.resolve(logout()).catch(() => {}).finally(() => { location.href = (out.dataset.root || '') + 'index.html'; }); return; }
    const box = document.querySelector('.admin-sidebar [data-as-apps].open');
    if (box && !e.target.closest('[data-as-apps]')) { box.classList.remove('open'); box.parentElement.querySelector('[data-as-switch]')?.setAttribute('aria-expanded', 'false'); }
  });
}

/**
 * Aplikasi yang boleh dibuka user + halaman tujuannya (relatif ke folder utama).
 * admin = sudah lolos cek admin. Disimpan 5 menit per sesi supaya pindah halaman cepat.
 */
export async function appsFor(email, admin) {
  email = String(email || '').toLowerCase();
  const key = 'navApps:' + email + ':' + (admin ? 1 : 0);
  try { const c = JSON.parse(sessionStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 5 * 60e3) return c.apps; } catch (_) {}
  const out = [{ key: 'lms', href: 'index.html' }];
  if (admin) out.push({ key: 'tms', href: 'tms/index.html' }, { key: 'cms', href: 'cms/index.html' }, { key: 'ap', href: 'ap/index.html' });
  else {
    const has = async (col, f, op) => { try { return !(await getDocs(query(collection(db, col), where(f, op, email), limit(1)))).empty; } catch { return false; } };
    const [ac, cmsTeam, viewer, idp, assessor, prob, atasan] = await Promise.all([isAcTeam({ email }), isCmsTeam({ email }), has('assessments', 'viewerEmails', 'array-contains'),
      has('developmentPlans', 'email', '=='), has('apBatches', 'assessorEmails', 'array-contains'), has('apProbation', 'email', '=='), has('apProbation', 'atasanEmail', '==')]);
    const tms = ac ? 'tms/competencies.html' : viewer ? 'tms/index.html' : idp ? 'tms/my-idp.html' : null;
    if (tms) out.push({ key: 'tms', href: tms });
    if (cmsTeam) out.push({ key: 'cms', href: 'cms/index.html' });
    const ap = ac ? 'ap/index.html' : assessor ? 'ap/rate.html' : prob ? 'ap/my-probation.html' : atasan ? 'ap/probation-review.html' : null;
    if (ap) out.push({ key: 'ap', href: ap });
  }
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), apps: out })); } catch (_) {}
  return out;
}
