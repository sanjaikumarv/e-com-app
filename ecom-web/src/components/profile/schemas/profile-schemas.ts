import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.url().safeParse(value).success,
      'Enter a valid URL',
    )
    .optional(),
  age: z
    .string()
    .trim()
    .refine((value) => {
      if (value === '') {
        return true;
      }
      const num = Number(value);
      return Number.isInteger(num) && num >= 1 && num <= 150;
    }, 'Age must be between 1 and 150')
    .optional(),
  gender: z.enum(['', 'MALE', 'FEMALE', 'OTHER']).optional(),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
