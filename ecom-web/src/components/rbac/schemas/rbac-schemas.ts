import { z } from 'zod';

const CODE_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9:._-]*$/;

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, 'Role name must be at least 2 characters').max(120),
  code: z
    .string()
    .trim()
    .min(2, 'Role code must be at least 2 characters')
    .max(100)
    .regex(CODE_REGEX, 'Use letters, numbers, :, ., _, or -'),
  description: z.string().trim().max(500).optional(),
});

export type CreateRoleFormValues = z.infer<typeof createRoleSchema>;

export const createPermissionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(CODE_REGEX, 'Use letters, numbers, :, ., _, or -'),
  resource: z.string().trim().min(2).max(60),
  action: z.string().trim().min(2).max(60),
  description: z.string().trim().max(500).optional(),
});

export type CreatePermissionFormValues = z.infer<typeof createPermissionSchema>;
