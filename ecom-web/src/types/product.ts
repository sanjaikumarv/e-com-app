import type { PaginationMetaDto } from "./user";

export const PRODUCT_STATUS = {
  DRAFT: "DRAFT",
  ACTIVE: "ACTIVE",
  ARCHIVED: "ARCHIVED",
} as const;

export type ProductStatus = (typeof PRODUCT_STATUS)[keyof typeof PRODUCT_STATUS];

export const ATTRIBUTE_TYPE = {
  TEXT: "TEXT",
  NUMBER: "NUMBER",
  BOOLEAN: "BOOLEAN",
  SELECT: "SELECT",
  COLOR: "COLOR",
} as const;

export type AttributeType = (typeof ATTRIBUTE_TYPE)[keyof typeof ATTRIBUTE_TYPE];

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  parentId?: string | null;
  isActive: boolean;
  sortOrder: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export interface ListCategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  parentId?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBrandPayload {
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  websiteUrl?: string;
  isActive?: boolean;
}

export type UpdateBrandPayload = Partial<CreateBrandPayload>;

export interface AttributeValue {
  id: string;
  attributeId: string;
  value: string;
  displayValue?: string | null;
  sortOrder: number;
}

export interface Attribute {
  id: string;
  name: string;
  code: string;
  type: AttributeType;
  isFilterable: boolean;
  isVariantAxis: boolean;
  values?: AttributeValue[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAttributePayload {
  name: string;
  code: string;
  type?: AttributeType;
  isFilterable?: boolean;
  isVariantAxis?: boolean;
}

export type UpdateAttributePayload = Partial<CreateAttributePayload>;

export interface CreateAttributeValuePayload {
  value: string;
  displayValue?: string;
  sortOrder?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  description?: string | null;
  status: ProductStatus;
  categoryId: string;
  category?: Category | null;
  brandId?: string | null;
  brand?: Brand | null;
  sellerId?: string | null;
  basePrice: number | string;
  compareAtPrice?: number | string | null;
  costPrice?: number | string | null;
  currency: string;
  taxClass?: string | null;
  isFeatured: boolean;
  tags?: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
  images?: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductPayload {
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  description?: string;
  status?: ProductStatus;
  categoryId: string;
  brandId?: string;
  sellerId?: string;
  basePrice: number;
  compareAtPrice?: number;
  costPrice?: number;
  currency?: string;
  taxClass?: string;
  isFeatured?: boolean;
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
  imageUrl?: string;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export interface ListProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProductStatus;
  categoryId?: string;
  brandId?: string;
  isFeatured?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetaDto;
}

export const WEIGHT_UNIT = {
  G: "G",
  KG: "KG",
  LB: "LB",
  OZ: "OZ",
} as const;

export type WeightUnit = (typeof WEIGHT_UNIT)[keyof typeof WEIGHT_UNIT];

export interface VariantAttributeValue {
  id: string;
  variantId: string;
  attributeId?: string;
  attribute?: Attribute;
  attributeValueId?: string | null;
  attributeValue?: (AttributeValue & { attribute?: Attribute }) | null;
  customValue?: string | null;
  createdAt?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  barcode?: string | null;
  title: string;
  weight?: number | string | null;
  weightUnit?: WeightUnit | null;
  isDefault: boolean;
  isActive: boolean;
  images?: VariantImage[];
  attributeValues?: VariantAttributeValue[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VariantSpecInput {
  name: string;
  value: string;
}

export interface CreateVariantPayload {
  productId: string;
  sku: string;
  barcode?: string;
  title: string;
  weight?: number;
  weightUnit?: WeightUnit;
  isDefault?: boolean;
  isActive?: boolean;
  imageUrl?: string;
  attributeValueIds?: string[];
  specs?: VariantSpecInput[];
}

export interface AssignVariantAttributePayload {
  attributeValueId?: string;
  name?: string;
  value?: string;
}

export type UpdateVariantPayload = Partial<Omit<CreateVariantPayload, "productId">>;

export interface VariantPrice {
  id: string;
  varientId: string;
  variantId?: string;
  price: number | string;
  compareAtPrice?: number | string | null;
  costPrice?: number | string | null;
  currency: string;
  isLatest: boolean;
  createdAt?: string;
}

export interface CreateVariantPricePayload {
  varientId: string;
  variantId?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  currency?: string;
  isLatest?: boolean;
}

export type UpdateVariantPricePayload = Partial<
  Omit<CreateVariantPricePayload, "varientId" | "variantId">
>;

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt?: string;
}

export interface CreateProductImagePayload {
  productId: string;
  url: string;
  altText?: string;
  sortOrder?: number;
  isPrimary?: boolean;
}

export type UpdateProductImagePayload = Partial<
  Omit<CreateProductImagePayload, "productId">
>;

export interface VariantImage {
  id: string;
  variantId: string;
  url: string;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt?: string;
}

export interface CreateVariantImagePayload {
  variantId: string;
  url: string;
  altText?: string;
  sortOrder?: number;
  isPrimary?: boolean;
}

export type UpdateVariantImagePayload = Partial<
  Omit<CreateVariantImagePayload, "variantId">
>;

export interface ProductAttribute {
  id: string;
  productId: string;
  attributeId?: string;
  attributeValueId?: string | null;
  customValue?: string | null;
  attribute?: Attribute;
  attributeValue?: (AttributeValue & { attribute?: Attribute }) | null;
}

export interface CreateProductAttributePayload {
  productId: string;
  attributeId?: string;
  name?: string;
  attributeValueId?: string;
  value?: string;
  customValue?: string;
}

export type UpdateProductAttributePayload = Partial<
  Omit<CreateProductAttributePayload, "productId" | "attributeId">
>;

export interface ProductStatusHistory {
  id: string;
  productId: string;
  status: ProductStatus;
  changedBy?: string | null;
  createdAt: string;
}

export interface CreateProductStatusPayload {
  productId: string;
  status: ProductStatus;
}
