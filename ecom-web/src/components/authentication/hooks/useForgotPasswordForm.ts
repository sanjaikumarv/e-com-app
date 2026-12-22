'use client';

import { useCallback, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { getApiErrorMessage } from '@/src/utils';
import { useForgotPassword } from '../api';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas/auth-schemas';

export function useForgotPasswordForm() {
  const mutation = useForgotPassword();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const handleSubmit = useCallback(
    async (values: ForgotPasswordFormValues) => {
      setServerError(null);
      setSuccessMessage(null);
      setDevResetToken(null);

      try {
        const response = await mutation.mutateAsync({
          email: values.email.toLowerCase(),
        });
        setSuccessMessage(response.message);
        if (response.data?.resetToken) {
          setDevResetToken(response.data.resetToken);
        }
      } catch (error) {
        setServerError(getApiErrorMessage(error));
      }
    },
    [mutation],
  );

  return {
    form,
    serverError,
    successMessage,
    devResetToken,
    isPending: mutation.isPending,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
