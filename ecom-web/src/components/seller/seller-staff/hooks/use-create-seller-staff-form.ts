'use client';

import { useCallback, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { CreatedStaffResponse } from '@/src/types';
import { getApiErrorMessage } from '@/src/utils';
import { useCreateSellerStaff } from '../api';
import {
  createSellerStaffSchema,
  type CreateSellerStaffFormValues,
} from '../schemas/seller-staff-schemas';

export function useCreateSellerStaffForm() {
  const mutation = useCreateSellerStaff();
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [createdStaff, setCreatedStaff] = useState<CreatedStaffResponse | null>(
    null,
  );

  const form = useForm<CreateSellerStaffFormValues>({
    resolver: zodResolver(createSellerStaffSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      storeId: '',
    },
  });

  const handleSubmit = useCallback(
    async (values: CreateSellerStaffFormValues) => {
      setFeedback(null);
      setCreatedStaff(null);

      try {
        const response = await mutation.mutateAsync({
          email: values.email.toLowerCase(),
          password: values.password,
          ...(values.phone ? { phone: values.phone } : {}),
          ...(values.firstName ? { firstName: values.firstName } : {}),
          ...(values.lastName ? { lastName: values.lastName } : {}),
          ...(values.storeId ? { storeId: values.storeId } : {}),
        });
        setCreatedStaff(response.data);
        setFeedback({ type: 'success', message: response.message });
        form.reset();
      } catch (error) {
        setFeedback({
          type: 'error',
          message: getApiErrorMessage(error, 'Failed to create seller staff'),
        });
      }
    },
    [form, mutation],
  );

  return {
    form,
    feedback,
    createdStaff,
    isPending: mutation.isPending,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
