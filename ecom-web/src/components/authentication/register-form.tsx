'use client';

import Link from 'next/link';
import { Alert, Button, Card, IconWrapper, Input } from '@/src/components/common';
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
} from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';
import { usePasswordVisibility } from '@/src/hooks';
import AuthHeader from './auth-header';
import { useRegisterForm, type RegistrationRole } from './hooks';

export interface RegisterFormProps {
  role: RegistrationRole;
}

export default function RegisterForm({ role }: RegisterFormProps) {
  const { form, serverError, isPending, onSubmit } = useRegisterForm(role);
  const passwordVisibility = usePasswordVisibility();
  const {
    register,
    formState: { errors },
  } = form;

  const isSeller = role === 'seller';

  return (
    <Card className="w-full max-w-md">
      <AuthHeader
        title={isSeller ? 'Create seller account' : 'Create account'}
        subtitle={
          isSeller
            ? 'Start managing your store and products'
            : 'Sign up to start shopping and managing orders'
        }
      />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            placeholder="Alice"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            placeholder="Doe"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Phone (optional)"
          placeholder="+919876543210"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label="Password"
          type={passwordVisibility.visible ? 'text' : 'password'}
          placeholder="At least 8 characters"
          autoComplete="new-password"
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

        <Button type="submit" loading={isPending} fullWidth>
          {isSeller ? 'Register as seller' : 'Create account'}
        </Button>
      </form>

      <div className="mt-6 space-y-2 border-t border-zinc-100 pt-4 text-center text-sm text-zinc-500 dark:border-zinc-800">
        <p>
          <Link
            href={APP_ROUTES.REGISTER}
            className="inline-flex items-center gap-1.5 font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeftIcon width={14} height={14} />
            Choose a different account type
          </Link>
        </p>
        <p>
          Already have an account?{' '}
          <Link
            href={APP_ROUTES.LOGIN}
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Sign in
          </Link>
        </p>
      </div>
    </Card>
  );
}
