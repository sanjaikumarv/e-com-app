export interface Permission {
  id: string;
  name: string;
  code: string;
  resource: string;
  action: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermissionsResponse {
  roleId: string;
  roleCode: string;
  addedCount?: number;
  permissions: Permission[];
}

export interface CreateRolePayload {
  name: string;
  code: string;
  description?: string | null;
  isActive?: boolean;
}

export interface AddRolePermissionsPayload {
  permissionIds: string[];
}

export interface CreatePermissionPayload {
  name: string;
  code: string;
  resource: string;
  action: string;
  description?: string | null;
  isActive?: boolean;
}

export interface UpdatePermissionPayload {
  name?: string;
  code?: string;
  resource?: string;
  action?: string;
  description?: string | null;
  isActive?: boolean;
}
