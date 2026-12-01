import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {fetchMe, loginRequest, registerRequest} from '../api/auth';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from '../storage/authStorage';
import {AuthUser} from '../types/auth';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: {
    first_name: string;
    father_name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const session = await loadAuthSession();
      if (session.token && session.user) {
        setToken(session.token);
        setUser(session.user);
        try {
          const me = await fetchMe(session.token);
          setUser(me);
          await saveAuthSession(session.token, me);
        } catch {
          // Keep cached session if /me fails (offline).
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const result = await loginRequest(identifier.trim(), password);
    setToken(result.token);
    setUser(result.user);
    await saveAuthSession(result.token, result.user);
  }, []);

  const register = useCallback(
    async (input: {
      first_name: string;
      father_name: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const result = await registerRequest(input);
      setToken(result.token);
      setUser(result.user);
      await saveAuthSession(result.token, result.user);
    },
    [],
  );

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    await clearAuthSession();
  }, []);

  const refreshMe = useCallback(async () => {
    if (!token) {
      return;
    }
    const me = await fetchMe(token);
    setUser(me);
    await saveAuthSession(token, me);
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      register,
      logout,
      refreshMe,
    }),
    [user, token, loading, login, register, logout, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
