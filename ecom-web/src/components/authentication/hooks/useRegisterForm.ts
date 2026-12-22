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
import { useRegisterCustomer, useRegisterSeller } from '../api';
import {
  registerSchema,
  type RegisterFormValues,
} from '../schemas/auth-schemas';

export type RegistrationRole = 'customer' | 'seller';

export function useRegisterForm(role: RegistrationRole) {
  const router = useRouter();
  const { setAuthSession } = useAuth();
  const customerMutation = useRegisterCustomer();
  const sellerMutation = useRegisterSeller();
  const [serverError, setServerError] = useState<string | null>(null);

  const activeMutation =
    role === 'seller' ? sellerMutation : customerMutation;

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  const handleSubmit = useCallback(
    async (values: RegisterFormValues) => {
      setServerError(null);
      const device = getBrowserDeviceInfo();

      try {
        const response = await activeMutation.mutateAsync({
          email: values.email.toLowerCase(),
          password: values.password,
          ...(values.phone ? { phone: values.phone } : {}),
          ...(values.firstName ? { firstName: values.firstName } : {}),
          ...(values.lastName ? { lastName: values.lastName } : {}),
          ...device,
        });
        setAuthSession(response.data);
        router.replace(getRoleHomeRoute(response.data.user.roles));
      } catch (error) {
        setServerError(getApiErrorMessage(error, 'Registration failed'));
      }
    },
    [activeMutation, router, setAuthSession],
  );

  return {
    form,
    serverError,
    isPending: activeMutation.isPending,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
