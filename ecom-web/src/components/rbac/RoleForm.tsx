'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert, Button, Input } from '@/src/components/common';
import type { CreateRolePayload } from '@/src/types';
import {
  createRoleSchema,
  type CreateRoleFormValues,
} from './schemas/rbac-schemas';

export interface RoleFormProps {
  isSubmitting: boolean;
  errorMessage?: string | null;
  onSubmit: (payload: CreateRolePayload) => Promise<void>;
}

export default function RoleForm({
  isSubmitting,
  errorMessage,
  onSubmit,
}: RoleFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: { name: '', code: '', description: '' },
  });

  async function submitForm(values: CreateRoleFormValues) {
    await onSubmit({
      name: values.name,
      code: values.code.toUpperCase(),
      description: values.description || null,
      isActive: true,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      className="space-y-4"
      noValidate
    >
      <div className="border-b border-zinc-100 pr-8 pb-3 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Create New Role
        </h2>
      </div>

      {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

      <Input
        label="Role Name"
        placeholder="e.g. Store Manager"
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Role Code"
        placeholder="e.g. STORE_MANAGER"
        error={errors.code?.message}
        {...register('code')}
      />

      <Input
        label="Description (optional)"
        placeholder="Describe what this role can access"
        error={errors.description?.message}
        {...register('description')}
      />

      <div className="flex justify-end pt-2">
        <Button type="submit" loading={isSubmitting}>
          Create role
        </Button>
      </div>
    </form>
  );
}
