'use client';

import Link from 'next/link';
import { Alert, Button, Card, IconWrapper, Input } from '@/src/components/common';
import { EyeIcon, EyeOffIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';
import { usePasswordVisibility } from '@/src/hooks';
import AuthHeader from './auth-header';
import { useLoginForm } from './hooks';

export default function LoginForm() {
  const { form, serverError, isPending, onSubmit } = useLoginForm();
  const passwordVisibility = usePasswordVisibility();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card className="w-full max-w-md">
      <AuthHeader
        title="Sign in"
        subtitle="Access your account using your email or phone number"
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Input
          label="Email or Phone"
          placeholder="you@example.com or +919876543210"
          autoComplete="username"
          error={errors.identifier?.message}
          {...register('identifier')}
        />

        <Input
          label="Password"
          type={passwordVisibility.visible ? 'text' : 'password'}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          rightSlot={
            <IconWrapper
              onClick={passwordVisibility.toggle}
              ariaLabel={
                passwordVisibility.visible ? 'Hide password' : 'Show password'
              }
            >
              {passwordVisibility.visible ? (
                <EyeOffIcon width={16} height={16} />
              ) : (
                <EyeIcon width={16} height={16} />
              )}
            </IconWrapper>
          }
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            href={APP_ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={isPending} fullWidth>
          Sign in
        </Button>
      </form>

      <div className="mt-6 space-y-2 border-t border-zinc-100 pt-4 text-center text-sm text-zinc-500 dark:border-zinc-800">
        <p>
          New customer?{' '}
          <Link
            href={APP_ROUTES.REGISTER_CUSTOMER}
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Create account
          </Link>
        </p>
        <p>
          Want to sell?{' '}
          <Link
            href={APP_ROUTES.REGISTER_SELLER}
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Register as seller
          </Link>
        </p>
      </div>
    </Card>
  );
}
