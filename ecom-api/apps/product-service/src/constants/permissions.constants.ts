export const CATEGORY_PERMISSION_CODES = {
  CREATE: 'category:create',
  READ: 'category:read',
  UPDATE: 'category:update',
  DELETE: 'category:delete',
} as const;

export const BRAND_PERMISSION_CODES = {
  CREATE: 'brand:create',
  READ: 'brand:read',
  UPDATE: 'brand:update',
  DELETE: 'brand:delete',
} as const;

export const ATTRIBUTE_PERMISSION_CODES = {
  CREATE: 'attribute:create',
  READ: 'attribute:read',
  UPDATE: 'attribute:update',
  DELETE: 'attribute:delete',
} as const;

export const PRODUCT_PERMISSION_CODES = {
  CREATE: 'product:create',
  READ: 'product:read',
  UPDATE: 'product:update',
  DELETE: 'product:delete',
} as const;

export const INVENTORY_PERMISSION_CODES = {
  READ: 'inventory:read',
  UPDATE: 'inventory:update',
} as const;
