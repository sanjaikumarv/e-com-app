let accessToken: string | null = null;
let sessionId: string | null = null;

const tokenStorage = {
  setToken(token: string | null): void {
    accessToken = token;
  },
  getToken(): string | null {
    return accessToken;
  },
  clearToken(): void {
    accessToken = null;
  },
  setSessionId(id: string | null): void {
    sessionId = id;
  },
  getSessionId(): string | null {
    return sessionId;
  },
  clearAll(): void {
    accessToken = null;
    sessionId = null;
  },
};

export default tokenStorage;
