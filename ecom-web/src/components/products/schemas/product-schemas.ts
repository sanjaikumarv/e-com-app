import { z } from "zod";
import { ATTRIBUTE_TYPE, PRODUCT_STATUS, WEIGHT_UNIT } from "@/src/types";

export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Product name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain lowercase letters, numbers, and hyphens only",
    ),
  sku: z.string().trim().min(1, "SKU is required"),
  categoryId: z.string().trim().min(1, "Please select a category"),
  brandId: z.string().optional(),
  status: z.enum([
    PRODUCT_STATUS.DRAFT,
    PRODUCT_STATUS.ACTIVE,
    PRODUCT_STATUS.ARCHIVED,
  ]),
  basePrice: z
    .string()
    .trim()
    .min(1, "Selling price is required")
    .refine(
      (val) => !Number.isNaN(Number(val)) && Number(val) >= 0,
      "Selling price must be a non-negative number",
    ),
  compareAtPrice: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
      "MRP must be a non-negative number",
    )
    .optional(),
  costPrice: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
      "Cost price must be a non-negative number",
    )
    .optional(),
  currency: z.string().trim().min(1, "Currency is required"),
  shortDescription: z.string().trim().optional(),
  description: z.string().trim().optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.url().safeParse(val).success,
      "Enter a valid image URL (e.g. https://...)",
    )
    .optional(),
  tagsText: z.string().trim().optional(),
  isFeatured: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain lowercase letters, numbers, and hyphens only",
    ),
  parentId: z.string().optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.url().safeParse(val).success,
      "Enter a valid image URL",
    )
    .optional(),
  description: z.string().trim().optional(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const brandFormSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain lowercase letters, numbers, and hyphens only",
    ),
  logoUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.url().safeParse(val).success,
      "Enter a valid logo URL",
    )
    .optional(),
  websiteUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.url().safeParse(val).success,
      "Enter a valid website URL (e.g. https://example.com)",
    )
    .optional(),
  description: z.string().trim().optional(),
});

export type BrandFormValues = z.infer<typeof brandFormSchema>;

export const attributeFormSchema = z.object({
  name: z.string().trim().min(1, "Attribute name is required"),
  code: z
    .string()
    .trim()
    .min(1, "Attribute code is required")
    .regex(
      /^[a-z0-9_]+$/,
      "Code must contain lowercase letters, numbers, and underscores only",
    ),
  type: z.enum([
    ATTRIBUTE_TYPE.TEXT,
    ATTRIBUTE_TYPE.NUMBER,
    ATTRIBUTE_TYPE.BOOLEAN,
    ATTRIBUTE_TYPE.SELECT,
    ATTRIBUTE_TYPE.COLOR,
  ]),
  isFilterable: z.boolean(),
  isVariantAxis: z.boolean(),
});

export type AttributeFormValues = z.infer<typeof attributeFormSchema>;

export const variantFormSchema = z.object({
  title: z.string().trim().min(1, "Variant title is required"),
  sku: z.string().trim().min(1, "Variant SKU is required"),
  barcode: z.string().trim().optional(),
  weight: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
      "Weight must be a non-negative number",
    )
    .optional(),
  weightUnit: z.enum([
    WEIGHT_UNIT.G,
    WEIGHT_UNIT.KG,
    WEIGHT_UNIT.LB,
    WEIGHT_UNIT.OZ,
  ]),
  price: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
      "Price must be a non-negative number",
    )
    .optional(),
  compareAtPrice: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
      "MRP must be a non-negative number",
    )
    .optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.url().safeParse(val).success,
      "Enter a valid image URL (e.g. https://...)",
    )
    .optional(),
  isDefault: z.boolean(),
});

export type VariantFormValues = z.infer<typeof variantFormSchema>;

export const productImageFormSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Image URL is required")
    .refine(
      (val) => z.url().safeParse(val).success,
      "Enter a valid image URL (e.g. https://...)",
    ),
  altText: z.string().trim().optional(),
  isPrimary: z.boolean(),
});

export type ProductImageFormValues = z.infer<typeof productImageFormSchema>;

export const productAttributeFormSchema = z.object({
  name: z.string().trim().min(1, "Specification name is required"),
  value: z.string().trim().min(1, "Specification value is required"),
});

export type ProductAttributeFormValues = z.infer<
  typeof productAttributeFormSchema
>;

export const variantSpecFormSchema = z.object({
  name: z.string().trim().min(1, "Spec name is required"),
  value: z.string().trim().min(1, "Spec value is required"),
});

export type VariantSpecFormValues = z.infer<typeof variantSpecFormSchema>;
