'use client';

import { Alert, Button, Card, IconWrapper, Input } from '@/src/components/common';
import { EyeIcon, EyeOffIcon, PlusIcon } from '@/src/components/common/icons';
import { usePasswordVisibility } from '@/src/hooks';
import { useCreateSellerStaffForm } from './hooks';

export default function CreateSellerStaffForm() {
  const { form, feedback, createdStaff, isPending, onSubmit } =
    useCreateSellerStaffForm();
  const passwordVisibility = usePasswordVisibility();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card className="max-w-2xl">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {feedback && (
          <Alert variant={feedback.type === 'error' ? 'error' : 'success'}>
            {feedback.message}
          </Alert>
        )}

        {createdStaff && (
          <Alert variant="info">
            Staff account created for{' '}
            <span className="font-semibold">{createdStaff.email}</span> (Role:{' '}
            {createdStaff.roles.join(', ')}).
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            placeholder="Sam"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            placeholder="Patel"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email"
          type="email"
          placeholder="staff@yourstore.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Phone (optional)"
          placeholder="+919876543210"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label="Temporary Password"
          type={passwordVisibility.visible ? 'text' : 'password'}
          placeholder="At least 8 characters"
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

        <Input
          label="Store ID (optional UUID)"
          placeholder="Scope staff access to a specific store"
          error={errors.storeId?.message}
          {...register('storeId')}
        />

        <div className="flex justify-end pt-2">
          <Button type="submit" loading={isPending}>
            <PlusIcon width={14} height={14} />
            Create staff member
          </Button>
        </div>
      </form>
    </Card>
  );
}
