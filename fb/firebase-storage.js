/* Pengganti firebase-storage (mockup) → file disimpan di Worker (KV) atau browser. */
import { putFile, fileUrl } from './backend.js?v=20261203b';
export function getStorage() { return {}; }
export function ref(storage, path) { return { fullPath: path, path, name: String(path).split('/').pop() }; }
export async function uploadBytes(r, file) { r._url = await putFile(r.fullPath, file); return { ref: r, metadata: { fullPath: r.fullPath, size: file.size, contentType: file.type } }; }
export async function getDownloadURL(r) { return r._url || fileUrl(r.fullPath); }
export async function deleteObject() {}
