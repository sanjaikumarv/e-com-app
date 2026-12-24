export interface AuthenticatedUser {
  sub: string;
  email: string | null;
  sid: string;
  deviceId: string | null;
  roles: string[];
  permissions: string[];
}

export interface ApiResponse<T = unknown> {
  success?: boolean;
  message: string;
  data: T;
}

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
  [key: string]: unknown;
}
