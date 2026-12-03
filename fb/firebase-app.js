/* Pengganti firebase-app (mockup). */
const apps = [];
export function initializeApp(cfg) { const a = { name: '[DEFAULT]', options: cfg || {} }; apps.push(a); return a; }
export function getApps() { return apps.length ? apps : [initializeApp({})]; }
export function getApp() { return getApps()[0]; }
