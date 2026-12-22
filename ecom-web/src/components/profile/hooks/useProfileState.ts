'use client';

import { useCallback, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { getApiErrorMessage } from '@/src/utils';
import { useMyPermissions, useMyProfile, useUpdateMyProfile } from '../api';
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from '../schemas/profile-schemas';

export function useProfileState() {
  const profileQuery = useMyProfile();
  const permissionsQuery = useMyPermissions();
  const updateMutation = useUpdateMyProfile();
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const profileData = profileQuery.data?.data ?? null;

  const form = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      avatarUrl: '',
      age: '',
      gender: '',
    },
  });

  useEffect(() => {
    if (!profileData) {
      return;
    }
    form.reset({
      firstName: profileData.profile?.firstName ?? '',
      lastName: profileData.profile?.lastName ?? '',
      avatarUrl: profileData.profile?.avatarUrl ?? '',
      age:
        profileData.profile?.age !== null &&
        profileData.profile?.age !== undefined
          ? String(profileData.profile.age)
          : '',
      gender: profileData.profile?.gender ?? '',
    });
  }, [form, profileData]);

  const handleSubmit = useCallback(
    async (values: UpdateProfileFormValues) => {
      setFeedback(null);
      try {
        const response = await updateMutation.mutateAsync({
          firstName: values.firstName || null,
          lastName: values.lastName || null,
          avatarUrl: values.avatarUrl || null,
          age: values.age ? Number(values.age) : null,
          gender: values.gender ? values.gender : null,
        });
        setFeedback({ type: 'success', message: response.message });
      } catch (error) {
        setFeedback({
          type: 'error',
          message: getApiErrorMessage(error, 'Failed to update profile'),
        });
      }
    },
    [updateMutation],
  );

  return {
    form,
    profileData,
    permissionsData: permissionsQuery.data?.data ?? null,
    isLoading: profileQuery.isLoading,
    isPermissionsLoading: permissionsQuery.isLoading,
    isSaving: updateMutation.isPending,
    feedback,
    onSubmit: form.handleSubmit(handleSubmit),
  };
}
