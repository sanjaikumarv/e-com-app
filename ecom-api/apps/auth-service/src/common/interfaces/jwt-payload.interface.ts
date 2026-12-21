export interface AccessTokenPayload {
  sub: string;
  email: string | null;
  sid: string;
  deviceId: string | null;
  roles: string[];
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  jti: string;
  type: 'refresh';
}

export interface AuthenticatedUser {
  sub: string;
  email: string | null;
  sid: string;
  deviceId: string | null;
  roles: string[];
}

export interface RefreshTokenUser extends RefreshTokenPayload {
  rawRefreshToken: string;
}
