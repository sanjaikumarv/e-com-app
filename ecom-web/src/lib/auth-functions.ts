import { API_ENDPOINTS, APP_ROUTES } from '@/src/constants';
import type { ApiResponse, AuthTokensResponse } from '@/src/types';
import { notifySessionRefreshed, notifyUnauthorized } from './auth-listeners';
import browserDB from './browser-database';
import { baseAxios } from './axios-client';
import { LOGIN_LOCAL_STORAGE_KEY } from './env';
import tokenStorage from './token-storage';

export function isUserMarkedLoggedIn(): boolean {
  return browserDB.getItem<boolean>(LOGIN_LOCAL_STORAGE_KEY) === true;
}

export function setLoggedInFlag(isLoggedIn: boolean): void {
  browserDB.setItem(isLoggedIn, LOGIN_LOCAL_STORAGE_KEY);
}

export function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof decoded.exp !== 'number') {
      return true;
    }
    const currentTime = Math.floor(Date.now() / 1000);
    return currentTime >= decoded.exp;
  } catch {
    return true;
  }
}

function forceLocalSignOut(): void {
  tokenStorage.clearAll();
  setLoggedInFlag(false);
  notifyUnauthorized();
  if (
    typeof window !== 'undefined' &&
    window.location.pathname !== APP_ROUTES.LOGIN
  ) {
    window.location.replace(APP_ROUTES.LOGIN);
  }
}

export async function makeSessionRefresh(
  isAccessTokenExist: string | null,
): Promise<string | null> {
  try {
    const response = await baseAxios.post<ApiResponse<AuthTokensResponse>>(
      API_ENDPOINTS.AUTH.REFRESH,
      {},
      { withCredentials: true },
    );
    const authData = response.data.data;
    const newAccessToken: string | null = authData?.accessToken ?? null;

    if (!newAccessToken && isAccessTokenExist) {
      forceLocalSignOut();
      return null;
    }

    if (newAccessToken && authData) {
      tokenStorage.setToken(newAccessToken);
      tokenStorage.setSessionId(authData.sessionId);
      setLoggedInFlag(true);
      notifySessionRefreshed(authData);
    }

    return newAccessToken;
  } catch {
    forceLocalSignOut();
    return null;
  }
}

export async function makeSessionRefreshWithPayload(): Promise<AuthTokensResponse | null> {
  try {
    const response = await baseAxios.post<ApiResponse<AuthTokensResponse>>(
      API_ENDPOINTS.AUTH.REFRESH,
      {},
      { withCredentials: true },
    );
    const authData = response.data.data;
    if (!authData?.accessToken) {
      forceLocalSignOut();
      return null;
    }
    tokenStorage.setToken(authData.accessToken);
    tokenStorage.setSessionId(authData.sessionId);
    setLoggedInFlag(true);
    notifySessionRefreshed(authData);
    return authData;
  } catch {
    tokenStorage.clearAll();
    setLoggedInFlag(false);
    return null;
  }
}
