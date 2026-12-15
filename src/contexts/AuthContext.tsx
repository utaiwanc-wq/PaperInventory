import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  auth,
  db,
  googleProvider,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import { OperationType, handleFirestoreError } from '../lib/firestoreError';

export type UserRole = 'admin' | 'staff' | 'dept_head' | 'procurement';
export type RequestedRole = 'staff' | 'dept_head' | 'procurement';

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
}

export interface AccessRequestRecord {
  uid: string;
  email: string;
  displayName: string;
  requestedRole: RequestedRole;
  status: 'pending' | 'approved' | 'rejected';
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'ผู้ดูแลระบบ (Admin)',
  staff: 'เจ้าหน้าที่พิมพ์ (Staff)',
  dept_head: 'หัวหน้าแผนก (Department Head)',
  procurement: 'ฝ่ายจัดซื้อ (Procurement)',
};

export type AuthStatus =
  | 'loading'
  | 'signed_out'
  | 'unverified_email'
  | 'deactivated'
  | 'pending_approval'
  | 'authorized';

interface AuthContextValue {
  authReady: boolean;
  authStatus: AuthStatus;
  firebaseUser: FirebaseUser | null;
  profile: UserProfileRecord | null;
  accessRequest: AccessRequestRecord | null;
  authError: string | null;
  isBusy: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  submitAccessRequest: (requestedRole: RequestedRole, displayName: string) => Promise<void>;
  refreshRoleStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [accessRequest, setAccessRequest] = useState<AccessRequestRecord | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const loadUserAuthorization = useCallback(async (user: FirebaseUser | null) => {
    if (!user) {
      setProfile(null);
      setAccessRequest(null);
      setAuthStatus('signed_out');
      return;
    }

    if (!user.emailVerified || !user.email) {
      setProfile(null);
      setAccessRequest(null);
      setAuthStatus('unverified_email');
      return;
    }

    const isPrimaryAdmin =
      user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

    const userPath = `users/${user.uid}`;
    let userSnap;
    try {
      userSnap = await getDoc(doc(db, 'users', user.uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (userSnap && userSnap.exists()) {
      const data = userSnap.data();
      const loadedProfile: UserProfileRecord = {
        uid: user.uid,
        email: String(data.email ?? user.email),
        displayName: String(data.displayName ?? user.displayName ?? user.email),
        role: (data.role as UserRole) ?? (isPrimaryAdmin ? 'admin' : 'staff'),
        active: Boolean(data.active),
      };

      if (!loadedProfile.active && !isPrimaryAdmin) {
        setProfile(loadedProfile);
        setAccessRequest(null);
        setAuthStatus('deactivated');
        return;
      }

      if (isPrimaryAdmin && loadedProfile.role !== 'admin') {
        loadedProfile.role = 'admin';
        loadedProfile.active = true;
      }

      setProfile(loadedProfile);
      setAccessRequest(null);
      setAuthStatus('authorized');
      return;
    }

    if (isPrimaryAdmin) {
      const cleanName = (user.displayName || user.email.split('@')[0] || 'Admin')
        .trim()
        .slice(0, 100);
      try {
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email.slice(0, 120),
          displayName: cleanName,
          role: 'admin',
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdByUid: user.uid,
          updatedByUid: user.uid,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, userPath);
      }

      setProfile({
        uid: user.uid,
        email: user.email,
        displayName: cleanName,
        role: 'admin',
        active: true,
      });
      setAccessRequest(null);
      setAuthStatus('authorized');
      return;
    }

    // Check if non-admin user already submitted an access request
    const reqPath = `accessRequests/${user.uid}`;
    let reqSnap;
    try {
      reqSnap = await getDoc(doc(db, 'accessRequests', user.uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, reqPath);
    }

    if (reqSnap && reqSnap.exists()) {
      const reqData = reqSnap.data();
      setAccessRequest({
        uid: user.uid,
        email: String(reqData.email ?? user.email),
        displayName: String(reqData.displayName ?? user.displayName ?? user.email),
        requestedRole: (reqData.requestedRole as RequestedRole) ?? 'staff',
        status: (reqData.status as 'pending' | 'approved' | 'rejected') ?? 'pending',
      });
    } else {
      setAccessRequest(null);
    }

    setProfile(null);
    setAuthStatus('pending_approval');
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      void loadUserAuthorization(user)
        .catch((err) => {
          setAuthError(
            err instanceof Error ? err.message : 'ไม่สามารถตรวจสอบสิทธิ์ผู้ใช้ได้'
          );
        })
        .finally(() => {
          setAuthReady(true);
        });
    });

    return unsubscribe;
  }, [loadUserAuthorization]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setIsBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'การเข้าสู่ระบบด้วย Google ไม่สำเร็จ';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('คุณปิดหน้าต่างเข้าสู่ระบบก่อนเสร็จสิ้น กรุณาลองใหม่อีกครั้ง');
      } else {
        setAuthError(message);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const signOut = async () => {
    setAuthError(null);
    setIsBusy(true);
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'ออกจากระบบไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const submitAccessRequest = async (
    requestedRole: RequestedRole,
    displayName: string
  ) => {
    if (!firebaseUser || !firebaseUser.email) return;
    const trimmedName = displayName.trim().slice(0, 100);
    if (!trimmedName) {
      setAuthError('กรุณาระบุชื่อ-นามสกุลก่อนส่งคำขออนุมัติสิทธิ์');
      return;
    }

    setIsBusy(true);
    setAuthError(null);
    const reqPath = `accessRequests/${firebaseUser.uid}`;
    try {
      await setDoc(doc(db, 'accessRequests', firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: firebaseUser.email.slice(0, 120),
        displayName: trimmedName,
        requestedRole,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAccessRequest({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: trimmedName,
        requestedRole,
        status: 'pending',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, reqPath);
    } finally {
      setIsBusy(false);
    }
  };

  const refreshRoleStatus = async () => {
    if (!firebaseUser) return;
    setIsBusy(true);
    setAuthError(null);
    try {
      await loadUserAuthorization(firebaseUser);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        authStatus,
        firebaseUser,
        profile,
        accessRequest,
        authError,
        isBusy,
        signInWithGoogle,
        signOut,
        submitAccessRequest,
        refreshRoleStatus,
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
