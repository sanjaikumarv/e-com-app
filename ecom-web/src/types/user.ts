import type { UserStatus } from './auth';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type AddressType = 'HOME' | 'WORK' | 'OTHER';
export type RoleScopeType = 'GLOBAL' | 'ORGANIZATION' | 'STORE';
export type PermissionEffect = 'ALLOW' | 'DENY';

export interface UserAddress {
  id: string;
  addressType: AddressType;
  fullName: string | null;
  phone: string | null;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface UserProfileData {
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  age: number | null;
  DOB: string | null;
  gender: Gender | null;
}

export interface UserRoleAssignment {
  code: string;
  name: string;
  scopeType: RoleScopeType;
  scopeId: string | null;
  scopeKey: string;
}

export interface UserProfileResponse {
  id: string;
  email: string | null;
  phone: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  profile: UserProfileData | null;
  roles: UserRoleAssignment[];
  addresses: UserAddress[];
}

export interface UpdateProfilePayload {
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  age?: number | null;
  DOB?: string | null;
  gender?: Gender | null;
}

export interface ScopeQuery {
  scopeType?: RoleScopeType;
  scopeId?: string;
}

export interface AssignUserPermissionPayload {
  permissionId: string;
  effect?: PermissionEffect;
  scopeType?: RoleScopeType;
  scopeId?: string;
  expiresAt?: string | null;
}

export interface EffectivePermissionItem {
  id: string;
  code: string;
  name: string;
  resource: string;
  action: string;
  source: 'ROLE' | 'USER_OVERRIDE';
}

export interface UserPermissionsResponse {
  userId: string;
  scopeType: RoleScopeType;
  scopeId: string | null;
  scopeKey: string;
  roles: string[];
  permissions: string[];
  details: EffectivePermissionItem[];
  denied: string[];
}

export interface PaginationMetaDto {
  per_page: number;
  page: number;
  found: number;
  total: number;
  total_pages: number;
}

export type UserSortField = 'createdAt' | 'email' | 'status';

export interface ListUsersQuery {
  page: number;
  limit: number;
  search?: string;
  role?: string;
  status?: UserStatus;
  isEmailVerified?: boolean;
  sortBy?: UserSortField;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminUserListItem {
  id: string;
  email: string | null;
  phone: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedUsersResponse {
  items: AdminUserListItem[];
  pagination: PaginationMetaDto;
}
