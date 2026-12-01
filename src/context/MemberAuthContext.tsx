import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  signInWithFirebaseGooglePopup,
  signOutFirebaseClient,
} from '../lib/firebaseClient';
import { cmsStore } from '../services/cmsStore';
import { FanMemberUser } from '../types/cms';

export type MemberPortalTab = 'signin' | 'signup' | 'forgot' | 'dashboard';

interface AuthActionResult {
  ok: boolean;
  error?: string;
  recoveryKey?: string;
}

interface ForgotPasswordResult {
  ok: boolean;
  method?: 'otp' | 'recovery_key';
  message?: string;
  error?: string;
}

interface MemberAuthContextValue {
  memberUser: FanMemberUser | null;
  memberToken: string | null;
  isLoading: boolean;
  isHydratingSession: boolean;
  lastRecoveryKey: string | null;
  isPortalOpen: boolean;
  portalTab: MemberPortalTab;
  openPortalModal: (tab?: MemberPortalTab) => void;
  closePortalModal: () => void;
  clearLastRecoveryKey: () => void;
  signUp: (params: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signIn: (params: { email: string; password: string }) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  linkGoogleAccount: () => Promise<AuthActionResult>;
  signInWithX: () => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<ForgotPasswordResult>;
  confirmPasswordReset: (params: {
    email: string;
    code: string;
    newPassword: string;
  }) => Promise<AuthActionResult>;
  updateDisplayName: (displayName: string) => Promise<AuthActionResult>;
  regenerateRecoveryKey: () => Promise<AuthActionResult>;
  deleteAccount: () => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const MemberAuthContext = createContext<MemberAuthContextValue | null>(null);

export function MemberAuthProvider({ children }: { children: ReactNode }) {
  const [memberUser, setMemberUser] = useState<FanMemberUser | null>(null);
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydratingSession, setIsHydratingSession] = useState(true);
  const [lastRecoveryKey, setLastRecoveryKey] = useState<string | null>(null);
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<MemberPortalTab>('signin');

  // Hydrate persistent HttpOnly cookie session on initial load
  useEffect(() => {
    let cancelled = false;
    fetch('/api/member-auth/me', {
      credentials: 'include',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: FanMemberUser; token?: string } | null) => {
        if (cancelled) return;
        if (data?.user) {
          setMemberUser(data.user);
          if (data.token) setMemberToken(data.token);
        } else {
          setMemberUser(null);
          setMemberToken(null);
        }
      })
      .catch(() => {
        // Keep unauthenticated if unreachable
      })
      .finally(() => {
        if (!cancelled) setIsHydratingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openPortalModal = useCallback(
    (tab?: MemberPortalTab) => {
      if (tab) {
        setPortalTab(tab);
      } else {
        setPortalTab(memberUser ? 'dashboard' : 'signin');
      }
      setIsPortalOpen(true);
    },
    [memberUser]
  );

  const closePortalModal = useCallback(() => {
    setIsPortalOpen(false);
  }, []);

  const clearLastRecoveryKey = useCallback(() => {
    setLastRecoveryKey(null);
  }, []);

  const signUp = useCallback(
    async (params: { displayName: string; email: string; password: string }) => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/member-auth/register', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: FanMemberUser;
          recoveryKey?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.token || !data.user) {
          return {
            ok: false,
            error: data.message || data.error || 'ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่อีกครั้ง',
          };
        }
        setMemberToken(data.token);
        setMemberUser(data.user);
        if (data.recoveryKey) {
          setLastRecoveryKey(data.recoveryKey);
        }
        return { ok: true, recoveryKey: data.recoveryKey };
      } catch {
        return {
          ok: false,
          error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const signIn = useCallback(async (params: { email: string; password: string }) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/member-auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: FanMemberUser;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return {
          ok: false,
          error: data.message || data.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
        };
      }
      setMemberToken(data.token);
      setMemberUser(data.user);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const idToken = await signInWithFirebaseGooglePopup();
      const res = await fetch('/api/member-auth/google', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: FanMemberUser;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return {
          ok: false,
          error: data.message || data.error || 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้',
        };
      }
      setMemberToken(data.token);
      setMemberUser(data.user);
      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้';
      return {
        ok: false,
        error: msg.includes('popup-closed-by-user')
          ? 'คุณปิดหน้าต่าง Google Sign-In ก่อนดำเนินการเสร็จสิ้น'
          : msg,
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const linkGoogleAccount = useCallback(async (): Promise<AuthActionResult> => {
    if (!memberUser) {
      return {
        ok: false,
        error: 'กรุณาเข้าสู่ระบบก่อนเชื่อมโยงบัญชี Google',
      };
    }
    setIsLoading(true);
    try {
      const idToken = await signInWithFirebaseGooglePopup();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (memberToken) headers.Authorization = `Bearer ${memberToken}`;

      const res = await fetch('/api/member-auth/link-google', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ idToken }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: FanMemberUser;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.user) {
        return {
          ok: false,
          error: data.message || data.error || 'ไม่สามารถเชื่อมโยงบัญชี Google ได้',
        };
      }
      if (data.token) setMemberToken(data.token);
      setMemberUser(data.user);
      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'ไม่สามารถเชื่อมโยงบัญชี Google ได้';
      return {
        ok: false,
        error: msg.includes('popup-closed-by-user')
          ? 'คุณปิดหน้าต่าง Google ก่อนการเชื่อมโยงเสร็จสิ้น'
          : msg,
      };
    } finally {
      setIsLoading(false);
    }
  }, [memberUser, memberToken]);

  const signInWithX = useCallback(async (): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const urlRes = await fetch('/api/auth/x/url', { credentials: 'include' });
      const urlData = (await urlRes.json().catch(() => ({}))) as {
        url?: string;
        message?: string;
        error?: string;
      };
      if (!urlRes.ok || !urlData.url) {
        return {
          ok: false,
          error:
            urlData.message ||
            urlData.error ||
            'ระบบเข้าสู่ระบบด้วย X ยังไม่พร้อมใช้งาน (ยังไม่ได้ตั้งค่า X_CLIENT_ID)',
        };
      }

      const width = 540;
      const height = 680;
      const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
      const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
      const popup = window.open(
        urlData.url,
        'pfd_x_oauth',
        `width=${width},height=${height},left=${left},top=${top},noopener=no`
      );

      if (!popup) {
        return {
          ok: false,
          error: 'เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปเพื่อเชื่อมต่อ X',
        };
      }

      return await new Promise<AuthActionResult>((resolve) => {
        let settled = false;

        const cleanup = () => {
          window.removeEventListener('message', onMessage);
          window.clearInterval(pollTimer);
          window.clearTimeout(timeoutId);
        };

        const finish = (result: AuthActionResult) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(result);
        };

        const onMessage = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;
          const payload = event.data as {
            type?: string;
            token?: string;
            user?: FanMemberUser;
            message?: string;
          } | null;
          if (!payload) return;

          if (payload.type === 'X_OAUTH_SUCCESS' && payload.user && payload.token) {
            setMemberToken(payload.token);
            setMemberUser(payload.user);
            finish({ ok: true });
          } else if (payload.type === 'X_OAUTH_ERROR') {
            finish({
              ok: false,
              error: payload.message || 'ไม่สามารถเชื่อมต่อบัญชี X ได้',
            });
          }
        };

        const pollTimer = window.setInterval(() => {
          if (popup.closed) {
            // Check cookie session briefly in case postMessage missed
            fetch('/api/member-auth/me', { credentials: 'include', cache: 'no-store' })
              .then((r) => (r.ok ? r.json() : null))
              .then((me: { user?: FanMemberUser; token?: string } | null) => {
                if (me?.user) {
                  setMemberUser(me.user);
                  if (me.token) setMemberToken(me.token);
                  finish({ ok: true });
                } else {
                  finish({
                    ok: false,
                    error: 'ปิดหน้าต่างเชื่อมต่อ X ก่อนเข้าสู่ระบบสำเร็จ',
                  });
                }
              })
              .catch(() => {
                finish({
                  ok: false,
                  error: 'ปิดหน้าต่างเชื่อมต่อ X ก่อนเข้าสู่ระบบสำเร็จ',
                });
              });
          }
        }, 450);

        const timeoutId = window.setTimeout(() => {
          finish({
            ok: false,
            error: 'หมดเวลาเชื่อมต่อบัญชี X กรุณาลองใหม่อีกครั้ง',
          });
        }, 120000);

        window.addEventListener('message', onMessage);
      });
    } catch {
      return {
        ok: false,
        error: 'เกิดข้อผิดพลาดระหว่างเชื่อมต่อ X กรุณาลองใหม่อีกครั้ง',
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<ForgotPasswordResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/member-auth/forgot-password', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        method?: 'otp' | 'recovery_key';
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          error: data.message || data.error || 'ไม่สามารถส่งคำขอรีเซ็ตรหัสผ่านได้',
        };
      }
      return {
        ok: true,
        method: data.method || 'recovery_key',
        message: data.message,
      };
    } catch {
      return {
        ok: false,
        error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const confirmPasswordReset = useCallback(
    async (params: {
      email: string;
      code: string;
      newPassword: string;
    }): Promise<AuthActionResult> => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/member-auth/reset-password', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: FanMemberUser;
          recoveryKey?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.token || !data.user) {
          return {
            ok: false,
            error: data.message || data.error || 'ไม่สามารถเปลี่ยนรหัสผ่านได้',
          };
        }
        setMemberToken(data.token);
        setMemberUser(data.user);
        if (data.recoveryKey) {
          setLastRecoveryKey(data.recoveryKey);
        }
        return { ok: true, recoveryKey: data.recoveryKey };
      } catch {
        return {
          ok: false,
          error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateDisplayName = useCallback(
    async (displayName: string): Promise<AuthActionResult> => {
      setIsLoading(true);
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (memberToken) headers.Authorization = `Bearer ${memberToken}`;

        const res = await fetch('/api/member-auth/profile', {
          method: 'PATCH',
          credentials: 'include',
          headers,
          body: JSON.stringify({ displayName }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: FanMemberUser;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return {
            ok: false,
            error: data.message || data.error || 'ไม่สามารถเปลี่ยนชื่อได้',
          };
        }
        if (data.token) setMemberToken(data.token);
        setMemberUser(data.user);
        void cmsStore.hydrateFromServer();
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
        };
      } finally {
        setIsLoading(false);
      }
    },
    [memberToken]
  );

  const regenerateRecoveryKey = useCallback(async (): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (memberToken) headers.Authorization = `Bearer ${memberToken}`;

      const res = await fetch('/api/member-auth/recovery-key', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      const data = (await res.json().catch(() => ({}))) as {
        recoveryKey?: string;
        user?: FanMemberUser;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.recoveryKey) {
        return {
          ok: false,
          error: data.message || data.error || 'ไม่สามารถสร้างรหัสกู้คืนใหม่ได้',
        };
      }
      if (data.user) setMemberUser(data.user);
      setLastRecoveryKey(data.recoveryKey);
      return { ok: true, recoveryKey: data.recoveryKey };
    } catch {
      return {
        ok: false,
        error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      };
    } finally {
      setIsLoading(false);
    }
  }, [memberToken]);

  const deleteAccount = useCallback(async (): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (memberToken) headers.Authorization = `Bearer ${memberToken}`;

      const res = await fetch('/api/member-auth/account', {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          error: data.message || data.error || 'ไม่สามารถลบบัญชีได้',
        };
      }
      setMemberToken(null);
      setMemberUser(null);
      setLastRecoveryKey(null);
      await signOutFirebaseClient();
      void cmsStore.hydrateFromServer();
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      };
    } finally {
      setIsLoading(false);
    }
  }, [memberToken]);

  const signOut = useCallback(async () => {
    const tokenSnapshot = memberToken;
    setMemberToken(null);
    setMemberUser(null);
    setLastRecoveryKey(null);
    try {
      const headers: Record<string, string> = {};
      if (tokenSnapshot) headers.Authorization = `Bearer ${tokenSnapshot}`;
      await fetch('/api/member-auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      await signOutFirebaseClient();
    } catch {
      // Ignore logout network error
    }
  }, [memberToken]);

  return (
    <MemberAuthContext.Provider
      value={{
        memberUser,
        memberToken,
        isLoading,
        isHydratingSession,
        lastRecoveryKey,
        isPortalOpen,
        portalTab,
        openPortalModal,
        closePortalModal,
        clearLastRecoveryKey,
        signUp,
        signIn,
        signInWithGoogle,
        linkGoogleAccount,
        signInWithX,
        requestPasswordReset,
        confirmPasswordReset,
        updateDisplayName,
        regenerateRecoveryKey,
        deleteAccount,
        signOut,
      }}
    >
      {children}
    </MemberAuthContext.Provider>
  );
}

export function useMemberAuth() {
  const ctx = useContext(MemberAuthContext);
  if (!ctx) {
    throw new Error('useMemberAuth must be used inside MemberAuthProvider');
  }
  return ctx;
}
