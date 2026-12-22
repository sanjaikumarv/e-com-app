'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Permission, Role } from '@/src/types';
import { getApiErrorMessage } from '@/src/utils';
import {
  useAddRolePermissions,
  useCreateRole,
  usePermissions,
  useRemoveRolePermission,
  useRolePermissions,
  useRoles,
} from '../api';

export function useRBACState() {
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [activeResource, setActiveResource] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const rolesQuery = useRoles();
  const permissionsQuery = usePermissions();
  const rolePermissionsQuery = useRolePermissions(selectedRole?.id ?? null);
  const createRoleMutation = useCreateRole();
  const addRolePermissionsMutation = useAddRolePermissions();
  const removeRolePermissionMutation = useRemoveRolePermission();

  const roles = rolesQuery.data?.data ?? [];
  const allPermissions = useMemo(
    () => permissionsQuery.data?.data ?? [],
    [permissionsQuery.data],
  );
  const assignedPermissionIds = useMemo(
    () =>
      new Set(
        (rolePermissionsQuery.data?.data?.permissions ?? []).map((p) => p.id),
      ),
    [rolePermissionsQuery.data],
  );

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, Permission[]> = {};
    for (const permission of allPermissions) {
      if (!groups[permission.resource]) {
        groups[permission.resource] = [];
      }
      groups[permission.resource].push(permission);
    }
    return groups;
  }, [allPermissions]);

  const handleOpenCreateRole = useCallback(() => {
    setFeedback(null);
    setSelectedRole(null);
    setRoleModalOpen(true);
  }, []);

  const handleSelectRole = useCallback((role: Role) => {
    setFeedback(null);
    setSelectedRole(role);
    setActiveResource(null);
  }, []);

  const handleCloseRoleModal = useCallback(() => {
    setRoleModalOpen(false);
  }, []);

  const handleClosePermissionsModal = useCallback(() => {
    setSelectedRole(null);
    setActiveResource(null);
  }, []);

  const handleTogglePermission = useCallback(
    async (permissionId: string, checked: boolean) => {
      if (!selectedRole) {
        return;
      }
      setFeedback(null);
      try {
        if (checked) {
          await addRolePermissionsMutation.mutateAsync({
            roleId: selectedRole.id,
            payload: { permissionIds: [permissionId] },
          });
        } else {
          await removeRolePermissionMutation.mutateAsync({
            roleId: selectedRole.id,
            permissionId,
          });
        }
      } catch (error) {
        setFeedback({ type: 'error', message: getApiErrorMessage(error) });
      }
    },
    [addRolePermissionsMutation, removeRolePermissionMutation, selectedRole],
  );

  return {
    roles,
    allPermissions,
    groupedPermissions,
    assignedPermissionIds,
    selectedRole,
    activeResource,
    setActiveResource,
    roleModalOpen,
    feedback,
    setFeedback,
    isLoading: rolesQuery.isLoading || permissionsQuery.isLoading,
    isRolePermissionsLoading: rolePermissionsQuery.isLoading,
    isCreatingRole: createRoleMutation.isPending,
    isUpdatingRolePermissions:
      addRolePermissionsMutation.isPending ||
      removeRolePermissionMutation.isPending,
    refetchRoles: rolesQuery.refetch,
    createRole: createRoleMutation.mutateAsync,
    handleOpenCreateRole,
    handleSelectRole,
    handleCloseRoleModal,
    handleClosePermissionsModal,
    handleTogglePermission,
  };
}
