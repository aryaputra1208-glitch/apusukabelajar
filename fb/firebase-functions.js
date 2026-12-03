/* Pengganti firebase-functions (mockup): fitur AI server tidak tersedia. */
export function getFunctions() { return {}; }
export function httpsCallable() {
  return async () => { const e = new Error('Fitur AI tidak tersedia di versi mockup.'); e.code = 'unavailable'; throw e; };
}
