import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './auth-context';
import * as authService from '../services/authService';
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
    // storage not available, the user will simply have to log in again
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readToken);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => readToken() !== null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    authService
      .getProfile(token)
      .then((profile) => {
        if (!cancelled) setUser(profile);
      })
            .catch(() => {
        // Sirf tab clear karo jab storage mein wahi token ho jo is request ne use kiya tha
        if (!cancelled && readToken() === token) {
          saveToken(null);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login({ email, password });
    saveToken(result.token);
    setUser(result.user);
    setToken(result.token);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const result = await authService.signup({ name, email, password });
    saveToken(result.token);
    setUser(result.user);
    setToken(result.token);
  }, []);

  const logout = useCallback(() => {
    saveToken(null);
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, signup, logout }),
    [user, token, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}