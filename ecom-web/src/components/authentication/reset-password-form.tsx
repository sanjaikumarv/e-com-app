'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Alert, Button, Card, Input } from '@/src/components/common';
import { ArrowLeftIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';
import AuthHeader from './auth-header';
import { useResetPasswordForm } from './hooks';

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const { form, serverError, successMessage, isPending, onSubmit } =
    useResetPasswordForm(initialToken);
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card className="w-full max-w-md">
      <AuthHeader
        title="Reset password"
        subtitle="Enter your reset token and choose a new password"
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}
        {successMessage && <Alert variant="success">{successMessage}</Alert>}

        <Input
          label="Reset Token"
          placeholder="Paste your reset token"
          error={errors.token?.message}
          {...register('token')}
        />

        <Input
          label="New Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />

        <Input
          label="Confirm New Password"
          type="password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" loading={isPending} fullWidth>
          Reset password
        </Button>
      </form>

      <div className="mt-6 border-t border-zinc-100 pt-4 text-center dark:border-zinc-800">
        <Link
          href={APP_ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeftIcon width={14} height={14} />
          Back to sign in
        </Link>
      </div>
    </Card>
  );
}
