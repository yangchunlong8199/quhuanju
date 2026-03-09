"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { AuthResponse, User } from "@/lib/auth-api";
import * as authApi from "@/lib/auth-api";

const TOKEN_KEY = "quhuanju_access";
const REFRESH_KEY = "quhuanju_refresh";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (phone: string, code: string) => Promise<void>;
  loginWithResponse: (res: AuthResponse) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    loading: true,
  });

  const loadStored = useCallback(async () => {
    if (typeof window === "undefined") return;
    const access = localStorage.getItem(TOKEN_KEY);
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (!access || !refresh) {
      setState({ user: null, token: null, loading: false });
      return;
    }
    try {
      const user = await authApi.getMe(access);
      setState({ user, token: access, loading: false });
    } catch {
      try {
        const { accessToken, refreshToken } = await authApi.refreshToken(refresh);
        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_KEY, refreshToken);
        const user = await authApi.getMe(accessToken);
        setState({ user, token: accessToken, loading: false });
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_KEY);
        setState({ user: null, token: null, loading: false });
      }
    }
  }, []);

  useEffect(() => {
    loadStored();
  }, [loadStored]);

  const login = useCallback(async (phone: string, code: string) => {
    const res = await authApi.login(phone, code);
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_KEY, res.refreshToken);
    setState({ user: res.user, token: res.accessToken, loading: false });
  }, []);

  const loginWithResponse = useCallback((res: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_KEY, res.refreshToken);
    setState({ user: res.user, token: res.accessToken, loading: false });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    setState({ user: null, token: null, loading: false });
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    const user = await authApi.getMe(token);
    setState((s) => (s.token ? { ...s, user } : s));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        loginWithResponse,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
