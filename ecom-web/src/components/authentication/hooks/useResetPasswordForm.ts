'use client';

import { useCallback, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { getApiErrorMessage } from '@/src/utils';
import { useResetPassword } from '../api';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas/auth-schemas';

export function useResetPasswordForm(initialToken = '') {
  const mutation = useResetPassword();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: initialToken,
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleSubmit = useCallback(
    async (values: ResetPasswordFormValues) => {
      setServerError(null);
      setSuccessMessage(null);

      try {
        const response = await mutation.mutateAsync({
          token: values.token,
          newPassword: values.newPassword,
        });
        setSuccessMessage(response.message);
        form.reset({ token: '', newPassword: '', confirmPassword: '' });
      } catch (error) {
        setServerError(getApiErrorMessage(error, 'Failed to reset password'));
      }
    },
    [form, mutation],
  );

  return {
    form,
    serverError,
    successMessage,
    isPending: mutation.isPending,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
