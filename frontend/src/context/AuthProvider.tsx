import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './auth-context';
import * as authService from '../services/authService';
import { ApiError } from '../services/api';
import type { User } from '../types/auth';

const TOKEN_KEY = 'notes_app_token';

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // storage not available, the session just will not survive a refresh
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readToken);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => readToken() !== null);
  const [restoreError, setRestoreError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The token the app currently considers valid (kept in memory)
  const tokenRef = useRef<string | null>(token);
  // Used to ignore login/signup responses that arrive too late
  const requestRef = useRef(0);

  const applySession = useCallback((nextToken: string | null, nextUser: User | null) => {
    requestRef.current += 1;
    tokenRef.current = nextToken;
    saveToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setRestoreError(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const isCurrent = () => !cancelled && tokenRef.current === token;

    authService
      .getProfile(token)
      .then((profile) => {
        if (!isCurrent()) return;
        setUser(profile);
        setRestoreError(false);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!isCurrent()) return;

        if (err instanceof ApiError && err.status === 401) {
          // Token rejected by the server. Do not wipe a newer token stored by another tab.
          if (readToken() === token) {
            saveToken(null);
          }
          tokenRef.current = null;
          setToken(null);
          setUser(null);
        } else {
          // Network error, timeout or server error: keep the stored session so it can be retried
          setRestoreError(true);
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  const retryRestore = useCallback(() => {
    setRestoreError(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const id = ++requestRef.current;
      const result = await authService.login({ email, password });
      if (id !== requestRef.current) return;
      applySession(result.token, result.user);
    },
    [applySession]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const id = ++requestRef.current;
      const result = await authService.signup({ name, email, password });
      if (id !== requestRef.current) return;
      applySession(result.token, result.user);
    },
    [applySession]
  );

  const logout = useCallback(() => {
    applySession(null, null);
  }, [applySession]);

  const value = useMemo(
    () => ({ user, token, loading, restoreError, retryRestore, login, signup, logout }),
    [user, token, loading, restoreError, retryRestore, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}