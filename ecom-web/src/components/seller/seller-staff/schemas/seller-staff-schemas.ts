import { z } from 'zod';

const PHONE_REGEX = /^\+?[1-9]\d{6,14}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const createSellerStaffSchema = z.object({
  firstName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  email: z.email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || PHONE_REGEX.test(value),
      'Enter a valid phone number',
    )
    .optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
  storeId: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || UUID_REGEX.test(value),
      'Enter a valid store UUID',
    )
    .optional(),
});

export type CreateSellerStaffFormValues = z.infer<
  typeof createSellerStaffSchema
>;
