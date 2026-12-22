'use client';

import {
  Alert,
  Button,
  PopupModalWrapper,
} from '@/src/components/common';
import { PlusIcon, RefreshIcon } from '@/src/components/common/icons';
import { getApiErrorMessage } from '@/src/utils';
import { useRBACState } from './hooks';
import RoleForm from './role-form';
import RoleList from './role-list';
import RolePermissionsContent from './role-permissions-content';

export default function RBACPanel() {
  const {
    roles,
    groupedPermissions,
    assignedPermissionIds,
    selectedRole,
    activeResource,
    setActiveResource,
    roleModalOpen,
    feedback,
    setFeedback,
    isLoading,
    isRolePermissionsLoading,
    isCreatingRole,
    isUpdatingRolePermissions,
    refetchRoles,
    createRole,
    handleOpenCreateRole,
    handleSelectRole,
    handleCloseRoleModal,
    handleClosePermissionsModal,
    handleTogglePermission,
  } = useRBACState();

  async function handleCreateRole(payload: {
    name: string;
    code: string;
    description?: string | null;
    isActive?: boolean;
  }) {
    setFeedback(null);
    try {
      const response = await createRole(payload);
      setFeedback({ type: 'success', message: response.message });
      handleCloseRoleModal();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(error, 'Failed to create role'),
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Roles & Permissions
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage system roles and toggle their assigned permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={isLoading}
            onClick={function handleRefresh() {
              void refetchRoles();
            }}
          >
            <RefreshIcon width={14} height={14} />
            Refresh
          </Button>
          <Button size="sm" onClick={handleOpenCreateRole}>
            <PlusIcon width={14} height={14} />
            Add Role
          </Button>
        </div>
      </div>

      {feedback && (
        <Alert variant={feedback.type === 'error' ? 'error' : 'success'}>
          {feedback.message}
        </Alert>
      )}

      <RoleList
        data={roles}
        isLoading={isLoading}
        onManagePermissions={handleSelectRole}
      />

      <PopupModalWrapper
        open={roleModalOpen}
        onClose={handleCloseRoleModal}
        width="max-w-lg"
      >
        <RoleForm
          isSubmitting={isCreatingRole}
          errorMessage={feedback?.type === 'error' ? feedback.message : null}
          onSubmit={handleCreateRole}
        />
      </PopupModalWrapper>

      <PopupModalWrapper
        open={Boolean(selectedRole)}
        onClose={handleClosePermissionsModal}
        width="max-w-2xl"
        height="max-h-[75vh] overflow-y-auto"
      >
        <RolePermissionsContent
          role={selectedRole}
          groupedPermissions={groupedPermissions}
          assignedPermissionIds={assignedPermissionIds}
          activeResource={activeResource}
          isLoading={isRolePermissionsLoading}
          isUpdating={isUpdatingRolePermissions}
          onSelectResource={setActiveResource}
          onTogglePermission={function togglePermission(id, checked) {
            void handleTogglePermission(id, checked);
          }}
        />
      </PopupModalWrapper>
    </div>
  );
}
