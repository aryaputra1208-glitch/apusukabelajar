// Helper "Firebase" yang dipakai bareng di semua halaman LMS.
// VERSI MOCKUP: modul firebase-* diganti fb/*.js (penyimpanan Cloudflare Worker / browser, login = pilih akun demo).
// Untuk tim IT: struktur data (koleksi & field) tetap sama seperti Firestore, lihat firestore.rules sebagai acuan akses.
// Import ini dari halaman lain: import { auth, db, loginWithGoogle, logout, ensureUserProfile } from './firebase-shared.js?v=20261204b';

import { initializeApp } from "./fb/firebase-app.js?v=20261203b";
import {
  getAuth, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInAnonymously, signOut, onAuthStateChanged
} from "./fb/firebase-auth.js?v=20261203b";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs, limit
} from "./fb/firebase-firestore.js?v=20261204a";

const firebaseConfig = {
  apiKey: "AIzaSyAhOrjsZJZLPmu-MhqQ8FaHp05E-eIJ8wU",
  authDomain: "lms-anteraja.firebaseapp.com",
  projectId: "lms-anteraja",
  storageBucket: "lms-anteraja.firebasestorage.app",
  messagingSenderId: "1012108901126",
  appId: "1:1012108901126:web:96c79d04340c11bede7c87",
  measurementId: "G-C1868ZCX9L"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const provider = new GoogleAuthProvider();
const msProvider = new OAuthProvider('microsoft.com');
// Kalau nanti dapat Tenant ID Anteraja dari IT, aktifkan baris ini supaya
// cuma akun Microsoft dalam tenant Anteraja yang muncul di picker login:
// msProvider.setCustomParameters({ tenant: 'GANTI_DENGAN_TENANT_ID_ANTERAJA' });

export function loginWithGoogle() {
  return signInWithPopup(auth, provider);
}

export function loginWithMicrosoft() {
  return signInWithPopup(auth, msProvider);
}

/** Dipakai Forms offline — login diam-diam di background, trainee tidak lihat apapun. */
export function loginAnonymously() {
  return signInAnonymously(auth);
}

export function logout() {
  return signOut(auth);
}

/**
 * Dipakai halaman LMS (index, trainer-*, admin-*, trainee-*) — SENGAJA
 * mengabaikan sesi anonim (yang dipakai khusus Forms offline). Kalau
 * Firebase masih "inget" sesi anonim dari kunjungan ke training-forms.html
 * sebelumnya, halaman LMS akan menganggap itu "belum login", bukan crash
 * waktu coba cari profil buat akun tanpa email.
 */
export function onAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (user && user.isAnonymous) {
      signOut(auth).finally(() => callback(null));
      return;
    }
    callback(user);
  });
}

// Bersihkan sisa pilihan mode uji role (fitur Test As sudah dihapus)
try { localStorage.removeItem('lmsTestAs'); } catch {}

/**
 * Dipanggil tiap kali user login. Kalau dokumen users/{uid} belum ada,
 * dibuatkan dengan role yang di-validasi oleh Firestore Rules (client TIDAK
 * bisa klaim role sembarangan — rules yang cek admins/trainers whitelist).
 * Return profil user (termasuk role) buat dipakai halaman.
 */
export async function ensureUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data();
  }

  // Cek status email dia sendiri di whitelist (rules cuma izinkan cek diri sendiri)
  const adminSnap = await getDoc(doc(db, 'admins', user.email));
  const trainerSnap = await getDoc(doc(db, 'trainers', user.email));
  const approvedSnap = await getDoc(doc(db, 'approved_users', user.email));
  const role = adminSnap.exists() ? 'admin' : (trainerSnap.exists() ? 'trainer' : 'trainee');
  const approved = approvedSnap.exists() ? approvedSnap.data() : {};

  const profile = {
    email: user.email,
    displayName: user.displayName || approved.nama || '',
    photoURL: user.photoURL || '',
    role,
    jabatan: '',
    level: approved.level || '',
    divisi: approved.divisi || '',
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, profile);
  return profile;
}

/** Anggota tim (bukan admin) — email terdaftar di dokumen settings yang diatur admin.
 *  Tim Assessment Center: settings/acConfig.teamEmails (TMS → Assessment Center → AC Settings) → TMS Assessment Center + Competency Dictionary (lihat saja).
 *  Tim Competency Management: settings/cmsTeam.emails (CMS → Assessment Settings) → seluruh CMS (kompetensi technical). */
const _teams = {};
function teamHas(key, docId, field, profile) {
  const email = String(profile?.email || '').toLowerCase(); if (!email) return Promise.resolve(false);
  if (!_teams[key]) _teams[key] = getDoc(doc(db, 'settings', docId)).then(s => (s.exists() ? (s.data()[field] || []) : []).map(e => String(e).toLowerCase())).catch(() => []);
  return _teams[key].then(list => list.includes(email));
}
export const isAcTeam = profile => teamHas('ac', 'acConfig', 'teamEmails', profile);
export const isCmsTeam = profile => teamHas('cms', 'cmsTeam', 'emails', profile);
