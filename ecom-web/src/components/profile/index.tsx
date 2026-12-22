'use client';

import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  NumberInput,
  PageLoader,
} from '@/src/components/common';
import { useProfileState } from './hooks';

export default function ProfilePanel() {
  const {
    form,
    profileData,
    permissionsData,
    isLoading,
    isPermissionsLoading,
    isSaving,
    feedback,
    onSubmit,
  } = useProfileState();
  const {
    register,
    formState: { errors },
  } = form;

  if (isLoading) {
    return <PageLoader label="Loading profile..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Update your personal details and view your assigned roles and
          permissions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {feedback && (
              <Alert variant={feedback.type === 'error' ? 'error' : 'success'}>
                {feedback.message}
              </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
            </div>

            <Input
              label="Avatar URL"
              placeholder="https://..."
              error={errors.avatarUrl?.message}
              {...register('avatarUrl')}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInput
                label="Age"
                placeholder="e.g. 25"
                maxLength={3}
                error={errors.age?.message}
                {...register('age')}
              />
              <div className="space-y-1.5">
                <label
                  htmlFor="gender"
                  className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  {...register('gender')}
                >
                  <option value="">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={isSaving}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Account
            </h2>
            <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {profileData?.email ?? '—'}
            </p>
            <p className="text-xs text-zinc-500">
              {profileData?.phone ?? 'No phone added'}
            </p>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Roles
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(profileData?.roles ?? []).map(function renderRole(role) {
                return (
                  <Badge key={`${role.code}-${role.scopeKey}`} variant="info">
                    {role.code}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Effective Permissions
            </h3>
            {isPermissionsLoading ? (
              <p className="text-xs text-zinc-500">Loading permissions...</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {(permissionsData?.permissions ?? []).length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No permissions assigned.
                  </p>
                ) : (
                  (permissionsData?.permissions ?? []).map(
                    function renderPermission(code) {
                      return (
                        <Badge key={code} variant="neutral">
                          {code}
                        </Badge>
                      );
                    },
                  )
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
