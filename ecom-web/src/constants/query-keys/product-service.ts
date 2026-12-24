export const PRODUCT_QUERY_KEYS = {
  PRODUCTS: {
    ALL: ["products"] as const,
    LIST: (encodedQuery: string) => ["products", "list", encodedQuery] as const,
    DETAIL: (id: string) => ["products", "detail", id] as const,
  },
  CATEGORIES: {
    ALL: ["categories"] as const,
    LIST: (encodedQuery: string) => ["categories", "list", encodedQuery] as const,
    DETAIL: (id: string) => ["categories", "detail", id] as const,
  },
  BRANDS: {
    ALL: ["brands"] as const,
    DETAIL: (id: string) => ["brands", "detail", id] as const,
  },
  ATTRIBUTES: {
    ALL: ["attributes"] as const,
    DETAIL: (id: string) => ["attributes", "detail", id] as const,
  },
  VARIANTS: {
    BY_PRODUCT: (productId: string) => ["variants", "product", productId] as const,
    DETAIL: (id: string) => ["variants", "detail", id] as const,
  },
  VARIANT_PRICES: {
    BY_PRODUCT: (productId: string) => ["variant-prices", "product", productId] as const,
    BY_VARIANT: (variantId: string) => ["variant-prices", "variant", variantId] as const,
  },
  PRODUCT_IMAGES: {
    BY_PRODUCT: (productId: string) => ["product-images", "product", productId] as const,
  },
  VARIANT_IMAGES: {
    BY_VARIANT: (variantId: string) => ["variant-images", "variant", variantId] as const,
  },
  PRODUCT_ATTRIBUTES: {
    BY_PRODUCT: (productId: string) => ["product-attributes", "product", productId] as const,
  },
  PRODUCT_STATUSES: {
    BY_PRODUCT: (productId: string) => ["product-statuses", "product", productId] as const,
  },
} as const;
