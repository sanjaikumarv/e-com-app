import type { PaginationMetaDto } from './user';

export type UserStatus = 'ACTIVE' | 'BLOCKED' | 'SUSPENDED' | 'DELETED';

export interface AuthUserSummary {
  id: string;
  email: string | null;
  phone: string | null;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
}

export interface AuthTokensResponse {
  tokenType: 'Bearer';
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken?: string;
  refreshTokenExpiresIn: number;
  sessionId: string;
  user: AuthUserSummary;
}

export interface DeviceInfoPayload {
  deviceName?: string;
  deviceId?: string;
}

export interface RegisterPayload extends DeviceInfoPayload {
  email: string;
  phone?: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface CreateSellerStaffPayload {
  email: string;
  phone?: string;
  password: string;
  firstName?: string;
  lastName?: string;
  storeId?: string;
}

export interface CreatedStaffResponse extends AuthUserSummary {
  assignedBy: string;
  storeId: string | null;
}

export interface LoginPayload extends DeviceInfoPayload {
  email?: string;
  phone?: string;
  password: string;
}

export interface RefreshTokenPayload {
  refreshToken?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  resetToken?: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface LogoutCurrentDevicePayload {
  sessionId?: string;
  deviceId?: string;
}

export interface ActiveSession {
  id: string;
  deviceName: string | null;
  deviceId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface ListSessionsQuery {
  page: number;
  limit: number;
}

export interface PaginatedSessionsResponse {
  items: ActiveSession[];
  pagination: PaginationMetaDto;
}
