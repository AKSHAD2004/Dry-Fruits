import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateEmail as firebaseUpdateEmail,
  updatePassword as firebaseUpdatePassword,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';

export interface AdminProfile {
  id: string;
  uid?: string;
  email: string;
  full_name: string;
  role?: 'owner' | 'staff';
  is_active: boolean;
  created_at?: unknown;
}

const DEFAULT_AUTHORIZED_ADMIN_UIDS = [
  'pAJvK1oyJAdMwZjoxX7ypMo84hH3',
  'pQ7tzOFHJMRBWeV3Pp3A3gp5gj93',
];

function parseCsvEnv(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const AUTHORIZED_ADMIN_UIDS = new Set([
  ...DEFAULT_AUTHORIZED_ADMIN_UIDS,
  ...parseCsvEnv(import.meta.env.VITE_AUTHORIZED_ADMIN_UIDS),
]);

const AUTHORIZED_ADMIN_EMAILS = new Set(
  parseCsvEnv(import.meta.env.VITE_AUTHORIZED_ADMIN_EMAILS).map((e) => e.toLowerCase())
);

function getFirebaseErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code || '');
  }
  return '';
}

function formatFirebaseError(err: unknown, fallback: string): string {
  const code = getFirebaseErrorCode(err);
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/user-disabled':
      return 'This authentication account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many failed sign-in attempts. Please wait a few minutes and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'This email address is already in use by another account.';
    case 'auth/weak-password':
      return 'New password must be at least 6 characters.';
    case 'auth/requires-recent-login':
      return 'Please enter your current password to verify your identity before changing credentials.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Network error: unable to reach Firebase. Please check your internet connection and try again.';
    case 'permission-denied':
    case 'firestore/permission-denied':
      return 'Firestore permission denied while verifying or initializing your admin profile. Ensure Firestore security rules are deployed and your account is authorized.';
    default:
      return err instanceof Error ? err.message : fallback;
  }
}

interface AdminAuthzResult {
  authorized: boolean;
  role: 'owner' | 'staff';
  fullName?: string;
}

async function checkAuthorizedAdmin(currentUser: User): Promise<AdminAuthzResult> {
  if (AUTHORIZED_ADMIN_UIDS.has(currentUser.uid)) {
    return { authorized: true, role: 'owner' };
  }

  const normalizedEmail = currentUser.email?.trim().toLowerCase() || '';
  if (normalizedEmail && AUTHORIZED_ADMIN_EMAILS.has(normalizedEmail)) {
    return { authorized: true, role: 'owner' };
  }

  try {
    const tokenResult = await currentUser.getIdTokenResult();
    if (tokenResult.claims.admin === true || tokenResult.claims.role === 'owner') {
      return { authorized: true, role: 'owner' };
    }
    if (tokenResult.claims.role === 'staff') {
      return { authorized: true, role: 'staff' };
    }
  } catch {
    // Continue to Firestore allowlist check if token claims cannot be read.
  }

  if (db) {
    const candidates = [currentUser.uid];
    if (currentUser.email) {
      candidates.push(currentUser.email.trim());
      if (normalizedEmail && normalizedEmail !== currentUser.email.trim()) {
        candidates.push(normalizedEmail);
      }
    }

    for (const identifier of candidates) {
      try {
        const allowSnap = await getDoc(doc(db, 'authorized_admins', identifier));
        if (allowSnap.exists()) {
          const allowData = allowSnap.data();
          if (allowData?.is_active !== false) {
            return {
              authorized: true,
              role: allowData?.role === 'staff' ? 'staff' : 'owner',
              fullName:
                typeof allowData?.full_name === 'string'
                  ? allowData.full_name
                  : undefined,
            };
          }
        }
      } catch (err) {
        if (getFirebaseErrorCode(err) !== 'permission-denied') {
          throw err;
        }
      }
    }
  }

  return { authorized: false, role: 'staff' };
}

const DEMO_SESSION_KEY = 'balaji_demo_admin_session';
const DEMO_EMAIL_KEY = 'balaji_demo_admin_email';
const DEMO_PASSWORD_KEY = 'balaji_demo_admin_password';

const getDemoEmail = () =>
  (typeof window !== 'undefined' && sessionStorage.getItem(DEMO_EMAIL_KEY)) ||
  'demo.admin@balajimall.com';

const getDemoPassword = () =>
  (typeof window !== 'undefined' && sessionStorage.getItem(DEMO_PASSWORD_KEY)) ||
  'DemoAdmin@2026';

const buildDemoUser = (email = getDemoEmail()) =>
  ({
    uid: 'demo-admin',
    email,
    displayName: 'Demo Admin',
  }) as User;

const buildDemoAdminProfile = (email = getDemoEmail()): AdminProfile => ({
  id: 'demo-admin',
  uid: 'demo-admin',
  email,
  full_name: 'Demo Admin',
  role: 'owner',
  is_active: true,
});

interface UpdateCredentialsInput {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
}

interface AuthContextValue {
  session: User | null;
  user: User | null;
  adminProfile: AdminProfile | null;
  isDemoSession: boolean;
  isLoading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  updateAdminCredentials: (input: UpdateCredentialsInput) => Promise<{ error: string | null }>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isDemoSession, setIsDemoSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const inFlightLoadsRef = useRef<Map<string, Promise<void>>>(new Map());

  const loadAdminProfile = useCallback(async (currentUser: User | null) => {
    if (!auth || !db || !currentUser) {
      setAdminProfile(null);
      return;
    }

    const existingLoad = inFlightLoadsRef.current.get(currentUser.uid);
    if (existingLoad) {
      await existingLoad;
      return;
    }

    const loadPromise = (async () => {
      try {
        const profileRef = doc(db, 'admin_profiles', currentUser.uid);
        let snap = await getDoc(profileRef);

        if (!snap.exists()) {
          const authz = await checkAuthorizedAdmin(currentUser);
          if (!authz.authorized) {
            await firebaseSignOut(auth);
            setUser(null);
            setAdminProfile(null);
            setAuthError(
              `No admin_profiles document found for UID: ${currentUser.uid}. This account is not authorized to initialize an admin profile.`
            );
            return;
          }

          await setDoc(profileRef, {
            uid: currentUser.uid,
            email: currentUser.email || '',
            is_active: true,
            created_at: serverTimestamp(),
            role: authz.role,
            full_name: authz.fullName || currentUser.displayName || 'Admin',
          });

          snap = await getDoc(profileRef);
        }

        const data = snap.data();
        if (!snap.exists() || data?.is_active !== true) {
          const uid = currentUser.uid;
          await firebaseSignOut(auth);
          setUser(null);
          setAdminProfile(null);
          setAuthError(
            !snap.exists()
              ? `Could not initialize admin_profiles/${uid} in Firestore.`
              : `Your admin account (UID: ${uid}) is disabled (is_active is false). Please contact the system owner.`
          );
          return;
        }

        setAuthError(null);
        setAdminProfile({
          id: currentUser.uid,
          uid: typeof data.uid === 'string' ? data.uid : currentUser.uid,
          email: data.email || currentUser.email || '',
          full_name: data.full_name || currentUser.displayName || 'Admin',
          role: data.role === 'staff' ? 'staff' : 'owner',
          is_active: Boolean(data.is_active),
          created_at: data.created_at,
        });
      } catch (err) {
        await firebaseSignOut(auth);
        setUser(null);
        setAdminProfile(null);
        setAuthError(
          formatFirebaseError(
            err,
            'Could not verify admin permissions in Firestore.'
          )
        );
      } finally {
        inFlightLoadsRef.current.delete(currentUser.uid);
      }
    })();

    inFlightLoadsRef.current.set(currentUser.uid, loadPromise);
    await loadPromise;
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await loadAdminProfile(nextUser);
      } else {
        setAdminProfile(null);
        if (typeof window !== 'undefined' && sessionStorage.getItem(DEMO_SESSION_KEY) === '1') {
          setIsDemoSession(true);
          setUser(buildDemoUser());
          setAdminProfile(buildDemoAdminProfile());
        } else {
          setIsDemoSession(false);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [loadAdminProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!auth) {
        return { error: 'Firebase is not configured.' };
      }
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      setIsDemoSession(false);
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await loadAdminProfile(cred.user);
        return { error: null };
      } catch (err) {
        if (
          email.trim().toLowerCase() === getDemoEmail().toLowerCase() &&
          password === getDemoPassword()
        ) {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem(DEMO_SESSION_KEY, '1');
          }
          setAuthError(null);
          setIsDemoSession(true);
          setUser(buildDemoUser());
          setAdminProfile(buildDemoAdminProfile());
          return { error: null };
        }
        return { error: formatFirebaseError(err, 'Failed to sign in.') };
      }
    },
    [loadAdminProfile]
  );

  const signInDemo = useCallback(async () => {
    setAuthError(null);
    if (auth) {
      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          'demo.admin@balajimall.com',
          'DemoAdmin@2026'
        );
        await loadAdminProfile(cred.user);
        if (auth.currentUser) {
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem(DEMO_SESSION_KEY);
          }
          setIsDemoSession(false);
          return;
        }
      } catch {
        // Fall back to local demo session if Firebase rules are not deployed yet.
      }
    }

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(DEMO_SESSION_KEY, '1');
    }
    setAuthError(null);
    setIsDemoSession(true);
    setUser(buildDemoUser());
    setAdminProfile(buildDemoAdminProfile());
  }, [loadAdminProfile]);

  const signOut = useCallback(async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    if (auth) {
      await firebaseSignOut(auth);
    }
    setIsDemoSession(false);
    setUser(null);
    setAdminProfile(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!auth) return { error: 'Firebase is not configured.' };
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { error: null };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Failed to send reset link.',
      };
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!auth?.currentUser) {
      return { error: 'No active signed-in session.' };
    }
    try {
      await firebaseUpdatePassword(auth.currentUser, newPassword);
      return { error: null };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Failed to update password.',
      };
    }
  }, []);

  const updateAdminCredentials = useCallback(
    async ({ currentPassword, newEmail, newPassword }: UpdateCredentialsInput) => {
      const trimmedEmail = newEmail?.trim() || '';
      if (trimmedEmail && !trimmedEmail.includes('@')) {
        return { error: 'Please enter a valid Admin ID (email address).' };
      }
      if (newPassword && newPassword.length < 6) {
        return { error: 'New password must be at least 6 characters.' };
      }

      if (isDemoSession) {
        const nextEmail = trimmedEmail || getDemoEmail();
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(DEMO_EMAIL_KEY, nextEmail);
          if (newPassword) {
            sessionStorage.setItem(DEMO_PASSWORD_KEY, newPassword);
          }
        }
        setUser(buildDemoUser(nextEmail));
        setAdminProfile(buildDemoAdminProfile(nextEmail));
        return { error: null };
      }

      if (!auth?.currentUser) {
        return { error: 'No active signed-in session.' };
      }
      if (!currentPassword) {
        return { error: 'Current password is required to update credentials.' };
      }

      try {
        const currentEmail = auth.currentUser.email || adminProfile?.email || '';
        const credential = EmailAuthProvider.credential(currentEmail, currentPassword);
        await reauthenticateWithCredential(auth.currentUser, credential);

        if (trimmedEmail && trimmedEmail.toLowerCase() !== currentEmail.toLowerCase()) {
          await firebaseUpdateEmail(auth.currentUser, trimmedEmail);
          if (db) {
            await updateDoc(doc(db, 'admin_profiles', auth.currentUser.uid), {
              email: trimmedEmail,
              updated_at: new Date().toISOString(),
            });
          }
          setAdminProfile((prev) => (prev ? { ...prev, email: trimmedEmail } : prev));
        }

        if (newPassword) {
          await firebaseUpdatePassword(auth.currentUser, newPassword);
        }

        return { error: null };
      } catch (err) {
        return {
          error: formatFirebaseError(err, 'Failed to update admin credentials.'),
        };
      }
    },
    [isDemoSession, adminProfile]
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        session: user,
        user,
        adminProfile,
        isDemoSession,
        isLoading,
        authError,
        signIn,
        signInDemo,
        signOut,
        sendPasswordReset,
        updatePassword,
        updateAdminCredentials,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
