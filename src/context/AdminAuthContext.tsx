import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getSupabaseClient, isSupabaseClientConfigured } from '../lib/supabaseClient';
import { cmsStore } from '../services/cmsStore';

export type AdminRole = 'Admin' | 'Super Admin';

export interface VerifiedAdminProfile {
  id: string;
  email: string;
  role: AdminRole;
  displayName: string;
  avatarUrl: string | null;
}

export type AdminAuthStatus =
  | 'loading'
  | 'not_configured'
  | 'unauthenticated'
  | 'unauthorized_role'
  | 'authenticated';

interface AdminAuthContextValue {
  status: AdminAuthStatus;
  adminUser: VerifiedAdminProfile | null;
  accessToken: string | null;
  deniedRole: string | null;
  deniedReason: string | null;
  deniedUserId: string | null;
  deniedDetail: string | null;
  errorMessage: string | null;
  serverConfigured: boolean | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AdminAuthStatus>('loading');
  const [adminUser, setAdminUser] = useState<VerifiedAdminProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [deniedRole, setDeniedRole] = useState<string | null>(null);
  const [deniedReason, setDeniedReason] = useState<string | null>(null);
  const [deniedUserId, setDeniedUserId] = useState<string | null>(null);
  const [deniedDetail, setDeniedDetail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);

  const verifyWithServer = useCallback(async (token: string | null) => {
    try {
      const configRes = await fetch('/api/admin/config-status');
      const configData = (await configRes.json()) as {
        configured: boolean;
        hasClientConfig: boolean;
        hasServerConfig: boolean;
      };
      setServerConfigured(configData.configured);

      if (!isSupabaseClientConfigured || !configData.hasServerConfig) {
        cmsStore.setAuthToken(null);
        setAdminUser(null);
        setAccessToken(null);
        setDeniedRole(null);
        setDeniedReason(null);
        setDeniedUserId(null);
        setDeniedDetail(null);
        setStatus('not_configured');
        return;
      }
    } catch {
      if (!isSupabaseClientConfigured) {
        cmsStore.setAuthToken(null);
        setStatus('not_configured');
        return;
      }
    }

    if (!token) {
      cmsStore.setAuthToken(null);
      setAdminUser(null);
      setAccessToken(null);
      setDeniedRole(null);
      setDeniedReason(null);
      setDeniedUserId(null);
      setDeniedDetail(null);
      setErrorMessage(null);
      setStatus('unauthenticated');
      return;
    }

    try {
      const response = await fetch('/api/admin/session', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = (await response.json()) as {
          authorized: boolean;
          user: VerifiedAdminProfile;
        };
        if (
          data.authorized &&
          (data.user.role === 'Admin' || data.user.role === 'Super Admin')
        ) {
          cmsStore.setAuthToken(token);
          setAdminUser(data.user);
          setAccessToken(token);
          setDeniedRole(null);
          setDeniedReason(null);
          setDeniedUserId(null);
          setDeniedDetail(null);
          setErrorMessage(null);
          setStatus('authenticated');
          return;
        }
      }

      const errPayload = (await response.json().catch(() => ({}))) as {
        error?: string;
        reason?: string;
        diagnosticDetail?: string | null;
        userId?: string;
        role?: string;
        message?: string;
      };

      if (response.status === 403) {
        setAdminUser(null);
        setAccessToken(null);
        setDeniedRole(errPayload.role || 'Member');
        setDeniedReason(errPayload.reason || null);
        setDeniedUserId(errPayload.userId || null);
        setDeniedDetail(errPayload.diagnosticDetail || null);
        setErrorMessage(
          errPayload.message ||
            'บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้า /admin (สงวนสิทธิ์เฉพาะ Admin และ Super Admin)'
        );
        setStatus('unauthorized_role');
        return;
      }

      if (response.status === 503) {
        setAdminUser(null);
        setAccessToken(null);
        setDeniedReason(null);
        setDeniedUserId(null);
        setStatus('not_configured');
        return;
      }

      setAdminUser(null);
      setAccessToken(null);
      setDeniedRole(null);
      setDeniedReason(null);
      setDeniedUserId(null);
      setDeniedDetail(null);
      setErrorMessage(errPayload.message || null);
      setStatus('unauthenticated');
    } catch {
      setAdminUser(null);
      setAccessToken(null);
      setErrorMessage('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อตรวจสอบสิทธิ์ได้');
      setStatus('unauthenticated');
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      await verifyWithServer(null);
      return;
    }
    const {
      data: { session },
    } = await supabase.auth.getSession();
    await verifyWithServer(session?.access_token ?? null);
  }, [verifyWithServer]);

  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseClient();

    refreshSession();

    if (!supabase) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      void verifyWithServer(session?.access_token ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshSession, verifyWithServer]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          ok: false,
          error: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase Auth ในระบบ',
        };
      }

      setErrorMessage(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        const msg =
          error?.message === 'Invalid login credentials'
            ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง'
            : error?.message || 'ไม่สามารถเข้าสู่ระบบได้';
        setErrorMessage(msg);
        return { ok: false, error: msg };
      }

      await verifyWithServer(data.session.access_token);
      return { ok: true };
    },
    [verifyWithServer]
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<{ ok: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          ok: false,
          error: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase Auth ในระบบ',
        };
      }

      const redirectTo = `${window.location.origin}/admin/login`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      return { ok: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    cmsStore.setAuthToken(null);
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAdminUser(null);
    setAccessToken(null);
    setDeniedRole(null);
    setDeniedReason(null);
    setDeniedUserId(null);
    setDeniedDetail(null);
    setErrorMessage(null);
    setStatus(isSupabaseClientConfigured ? 'unauthenticated' : 'not_configured');
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      adminUser,
      accessToken,
      deniedRole,
      deniedReason,
      deniedUserId,
      deniedDetail,
      errorMessage,
      serverConfigured,
      signIn,
      sendPasswordReset,
      signOut,
      refreshSession,
    }),
    [
      status,
      adminUser,
      accessToken,
      deniedRole,
      deniedReason,
      deniedUserId,
      deniedDetail,
      errorMessage,
      serverConfigured,
      signIn,
      sendPasswordReset,
      signOut,
      refreshSession,
    ]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
