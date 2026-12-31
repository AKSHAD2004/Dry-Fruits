import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import {
  addDoc,
  collection,
  Firestore,
  getFirestore,
  serverTimestamp,
} from 'firebase/firestore';
import {
  FirebaseStorage,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { Analytics, getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDzEqGHz_7oOSHLBOyLQxxVma0Mb7QqAW8',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'dry-fruit-mall-b49b4.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'dry-fruit-mall-b49b4',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dry-fruit-mall-b49b4.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '470964264214',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:470964264214:web:5504d6f6116b3af7868437',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-5HZS3V8WE1',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (!app || typeof window === 'undefined' || !firebaseConfig.measurementId) {
    return null;
  }
  const supported = await isSupported().catch(() => false);
  return supported ? getAnalytics(app) : null;
}

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  void getFirebaseAnalytics();
}

export interface SubmitEnquiryInput {
  product: string;
  name: string;
  phone: string;
  boxes: number;
  city: string;
  honeypot?: string;
}

const RATE_LIMIT_KEY = 'balaji_enquiry_timestamps_v1';

export async function submitEnquiryToFirestore(
  input: SubmitEnquiryInput
): Promise<{ referenceCode: string; saved: boolean }> {
  const referenceCode = `BM-${Date.now().toString().slice(-5)}`;

  // Honeypot check: silently pretend success without writing spam
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { referenceCode: 'BM-00000', saved: false };
  }

  // Client-side rate limit: max 5 enquiries per 10 minutes
  try {
    const now = Date.now();
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const prev: number[] = raw ? JSON.parse(raw) : [];
    const recent = prev.filter((ts) => now - ts < 10 * 60 * 1000);
    if (recent.length >= 5) {
      throw new Error('Too many enquiries submitted recently. Please wait a few minutes.');
    }
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify([...recent, now]));
  } catch (err) {
    if (err instanceof Error && err.message.includes('Too many')) {
      throw err;
    }
  }

  if (!db) {
    return { referenceCode, saved: false };
  }

  await addDoc(collection(db, 'enquiries'), {
    reference_code: referenceCode,
    product: input.product.trim() || 'General Wholesale Inquiry',
    name: input.name.trim(),
    phone: input.phone.trim(),
    boxes: Math.max(1, Math.min(100000, Number(input.boxes) || 15)),
    city: input.city.trim() || 'Solapur',
    status: 'New',
    notes: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    server_created_at: serverTimestamp(),
  });

  return { referenceCode, saved: true };
}

export async function uploadSiteMedia(
  file: File,
  folder: 'products' | 'gallery' | 'site'
): Promise<string> {
  if (!storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Only JPG, PNG, and WebP images are allowed.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image must be smaller than 10 MB.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const fileRef = ref(storage, `site-media/${folder}/${safeName}`);
  try {
    await uploadBytes(fileRef, file, { contentType: file.type });
    return await getDownloadURL(fileRef);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/404|not-found|bucket|retry-limit|unauthorized/i.test(msg)) {
      throw new Error(
        'Firebase Storage is not enabled or accessible yet. Enable Storage in Firebase Console → Storage → Get Started, or paste an Image URL directly.'
      );
    }
    throw err;
  }
}

export async function uploadSiteVideo(
  file: File,
  folder: 'products' | 'gallery' | 'site'
): Promise<string> {
  if (!storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  const allowed = ['video/mp4', 'video/webm', 'video/quicktime', 'image/gif'];
  if (!allowed.includes(file.type)) {
    throw new Error('Only MP4, WebM, MOV videos or GIF animations are allowed.');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('Video must be smaller than 25 MB.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const fileRef = ref(storage, `site-media/${folder}/${safeName}`);
  try {
    await uploadBytes(fileRef, file, { contentType: file.type });
    return await getDownloadURL(fileRef);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/404|not-found|bucket|retry-limit|unauthorized/i.test(msg)) {
      if (file.size <= 700 * 1024) {
        return await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read video file.'));
          reader.readAsDataURL(file);
        });
      }
      throw new Error(
        'Firebase Storage is not enabled yet (max 700 KB without Storage). Enable Storage in Firebase Console → Storage → Get Started, or paste a Video URL.'
      );
    }
    throw err;
  }
}

export { app, auth, db, storage };
