"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS, APP_ROUTES } from "@/src/constants";
import {
  isUserMarkedLoggedIn,
  makeSessionRefreshWithPayload,
  mutator,
  registerAuthListeners,
  setLoggedInFlag,
  tokenStorage,
} from "@/src/lib";
import type {
  AuthTokensResponse,
  AuthUserSummary,
  MessageResponse,
  RevokedSessionsResponse,
} from "@/src/types";
import { LoaderIcon } from "../components/common/icons";

export interface AuthContextValue {
  user: AuthUserSummary | null;
  sessionId: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  setAuthSession: (auth: AuthTokensResponse) => void;
  clearAuthSession: () => void;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [sessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const setAuthSession = useCallback((auth: AuthTokensResponse) => {
    tokenStorage.setToken(auth.accessToken);
    tokenStorage.setSessionId(auth.sessionId);
    setLoggedInFlag(true);
    setUser(auth.user);
    setCurrentSessionId(auth.sessionId);
  }, []);

  const clearAuthSession = useCallback(() => {
    tokenStorage.clearAll();
    setLoggedInFlag(false);
    setUser(null);
    setCurrentSessionId(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    registerAuthListeners({
      onRefreshed(auth) {
        setUser(auth.user);
        setCurrentSessionId(auth.sessionId);
      },
      onUnauthorized() {
        clearAuthSession();
        router.replace(APP_ROUTES.LOGIN);
      },
    });

    return () => {
      registerAuthListeners({});
    };
  }, [clearAuthSession, router]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapSession() {
      if (!isUserMarkedLoggedIn()) {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
        return;
      }

      const auth = await makeSessionRefreshWithPayload();
      if (!cancelled) {
        if (auth) {
          setUser(auth.user);
          setCurrentSessionId(auth.sessionId);
        } else {
          setUser(null);
          setCurrentSessionId(null);
        }
        setIsBootstrapping(false);
      }
    }

    void bootstrapSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await mutator<Record<string, never>, MessageResponse>(
        API_ENDPOINTS.AUTH.LOGOUT,
        {},
      );
    } finally {
      clearAuthSession();
      router.replace(APP_ROUTES.LOGIN);
    }
  }, [clearAuthSession, router]);

  const logoutAllDevices = useCallback(async () => {
    try {
      await mutator<Record<string, never>, RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.LOGOUT_ALL_DEVICES,
        {},
      );
    } finally {
      clearAuthSession();
      router.replace(APP_ROUTES.LOGIN);
    }
  }, [clearAuthSession, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      sessionId,
      isAuthenticated: user !== null,
      isBootstrapping,
      setAuthSession,
      clearAuthSession,
      logout,
      logoutAllDevices,
    }),
    [
      user,
      sessionId,
      isBootstrapping,
      setAuthSession,
      clearAuthSession,
      logout,
      logoutAllDevices,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {isBootstrapping ? (
        <LoaderIcon className="animate-spin" width={30} height={30} />
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
