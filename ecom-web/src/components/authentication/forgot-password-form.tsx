'use client';

import Link from 'next/link';
import { Alert, Button, Card, Input } from '@/src/components/common';
import { ArrowLeftIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';
import AuthHeader from './auth-header';
import { useForgotPasswordForm } from './hooks';

export default function ForgotPasswordForm() {
  const {
    form,
    serverError,
    successMessage,
    devResetToken,
    isPending,
    onSubmit,
  } = useForgotPasswordForm();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card className="w-full max-w-md">
      <AuthHeader
        title="Forgot password"
        subtitle="Enter your email to request a password reset token"
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}
        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {devResetToken && (
          <Alert variant="info">
            <p className="font-medium">Development reset token:</p>
            <p className="mt-1 break-all font-mono text-xs">{devResetToken}</p>
            <Link
              href={`${APP_ROUTES.RESET_PASSWORD}?token=${encodeURIComponent(devResetToken)}`}
              className="mt-2 inline-block text-xs font-semibold underline"
            >
              Continue to reset password
            </Link>
          </Alert>
        )}

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" loading={isPending} fullWidth>
          Send reset link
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
