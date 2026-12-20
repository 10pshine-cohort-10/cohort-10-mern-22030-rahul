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
  // The token the app currently considers valid (kept in memory, not in storage)
  const tokenRef = useRef<string | null>(token);

  const applySession = useCallback((nextToken: string | null, nextUser: User | null) => {
    tokenRef.current = nextToken;
    saveToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const isCurrent = () => !cancelled && tokenRef.current === token;

    authService
      .getProfile(token)
      .then((profile) => {
        if (isCurrent()) setUser(profile);
      })
      .catch((err: unknown) => {
        // Only an explicit 401 means the token is bad; network/server errors keep the session
        if (isCurrent() && err instanceof ApiError && err.status === 401) {
          applySession(null, null);
        }
      })
      .finally(() => {
        if (isCurrent()) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, applySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await authService.login({ email, password });
      applySession(result.token, result.user);
    },
    [applySession]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await authService.signup({ name, email, password });
      applySession(result.token, result.user);
    },
    [applySession]
  );

  const logout = useCallback(() => {
    applySession(null, null);
  }, [applySession]);

  const value = useMemo(
    () => ({ user, token, loading, login, signup, logout }),
    [user, token, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}