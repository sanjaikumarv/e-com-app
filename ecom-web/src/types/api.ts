export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface ApiErrorBody {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export interface MessageResponse {
  message?: string;
}

export interface RevokedSessionsResponse {
  revokedSessions: number;
}

export type HttpMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE';
