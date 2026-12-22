import type { AuthTokensResponse } from '@/src/types';

export type SessionRefreshedListener = (auth: AuthTokensResponse) => void;
export type UnauthorizedListener = () => void;

let onRefreshed: SessionRefreshedListener | null = null;
let onUnauthorized: UnauthorizedListener | null = null;

export function registerAuthListeners(listeners: {
  onRefreshed?: SessionRefreshedListener;
  onUnauthorized?: UnauthorizedListener;
}): void {
  onRefreshed = listeners.onRefreshed ?? null;
  onUnauthorized = listeners.onUnauthorized ?? null;
}

export function notifySessionRefreshed(auth: AuthTokensResponse): void {
  onRefreshed?.(auth);
}

export function notifyUnauthorized(): void {
  onUnauthorized?.();
}
