'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/src/contexts';
import {
  getApiErrorMessage,
  getBrowserDeviceInfo,
  getRoleHomeRoute,
} from '@/src/utils';
import { useLogin } from '../api';
import { loginSchema, type LoginFormValues } from '../schemas/auth-schemas';

export function useLoginForm() {
  const router = useRouter();
  const { setAuthSession } = useAuth();
  const loginMutation = useLogin();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const handleSubmit = useCallback(
    async (values: LoginFormValues) => {
      setServerError(null);
      const isEmail = values.identifier.includes('@');
      const device = getBrowserDeviceInfo();

      try {
        const response = await loginMutation.mutateAsync({
          ...(isEmail
            ? { email: values.identifier.toLowerCase() }
            : { phone: values.identifier }),
          password: values.password,
          ...device,
        });
        setAuthSession(response.data);
        router.replace(getRoleHomeRoute(response.data.user.roles));
      } catch (error) {
        setServerError(getApiErrorMessage(error, 'Invalid credentials'));
      }
    },
    [loginMutation, router, setAuthSession],
  );

  return {
    form,
    serverError,
    isPending: loginMutation.isPending,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
