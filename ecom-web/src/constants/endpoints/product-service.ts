import { PRODUCT_API_BASE_URL } from "../../lib";

function createServiceEndpoints(baseUrl: string) {
  return {
    ROOT: baseUrl,
    endpoint: (path: string) => `${baseUrl}${path}`,
  };
}

const productService = createServiceEndpoints(PRODUCT_API_BASE_URL);

export const PRODUCT_API_ENDPOINTS = {
  PRODUCTS: {
    ROOT: productService.endpoint("/products"),
    LIST: productService.endpoint("/products/list"),
    BY_ID: (id: string) => productService.endpoint(`/products/${id}`),
  },
  CATEGORIES: {
    ROOT: productService.endpoint("/categories"),
    LIST: productService.endpoint("/categories/list"),
    BY_ID: (id: string) => productService.endpoint(`/categories/${id}`),
  },
  BRANDS: {
    ROOT: productService.endpoint("/brands"),
    BY_ID: (id: string) => productService.endpoint(`/brands/${id}`),
  },
  ATTRIBUTES: {
    ROOT: productService.endpoint("/attributes"),
    BY_ID: (id: string) => productService.endpoint(`/attributes/${id}`),
    VALUES: (id: string) => productService.endpoint(`/attributes/${id}/values`),
  },
  VARIANTS: {
    ROOT: productService.endpoint("/variants"),
    BY_PRODUCT: (productId: string) =>
      productService.endpoint(`/variants/product/${productId}`),
    BY_ID: (id: string) => productService.endpoint(`/variants/${id}`),
  },
  VARIANT_PRICES: {
    ROOT: productService.endpoint("/variant-prices"),
    BY_PRODUCT: (productId: string) =>
      productService.endpoint(`/variant-prices/product/${productId}`),
    BY_VARIANT: (variantId: string) =>
      productService.endpoint(`/variant-prices/variant/${variantId}`),
    BY_ID: (id: string) => productService.endpoint(`/variant-prices/${id}`),
  },
  PRODUCT_IMAGES: {
    ROOT: productService.endpoint("/product-images"),
    BY_PRODUCT: (productId: string) =>
      productService.endpoint(`/product-images/product/${productId}`),
    BY_ID: (id: string) => productService.endpoint(`/product-images/${id}`),
  },
  VARIANT_IMAGES: {
    ROOT: productService.endpoint("/variant-images"),
    BY_VARIANT: (variantId: string) =>
      productService.endpoint(`/variant-images/variant/${variantId}`),
    BY_ID: (id: string) => productService.endpoint(`/variant-images/${id}`),
  },
  PRODUCT_ATTRIBUTES: {
    ROOT: productService.endpoint("/product-attributes"),
    BY_PRODUCT: (productId: string) =>
      productService.endpoint(`/product-attributes/product/${productId}`),
    BY_ID: (id: string) => productService.endpoint(`/product-attributes/${id}`),
  },
  PRODUCT_STATUSES: {
    ROOT: productService.endpoint("/product-statuses"),
    BY_PRODUCT: (productId: string) =>
      productService.endpoint(`/product-statuses/product/${productId}`),
  },
} as const;

export const PRODUCTS_ENDPOINTS = {
  ROOT: "/products",
  LIST: "/products/list",
  BY_ID: (id: string) => `/products/${id}`,
} as const;

export const CATEGORIES_ENDPOINTS = {
  ROOT: "/categories",
  LIST: "/categories/list",
  BY_ID: (id: string) => `/categories/${id}`,
} as const;

export const BRANDS_ENDPOINTS = {
  ROOT: "/brands",
  BY_ID: (id: string) => `/brands/${id}`,
} as const;

export const ATTRIBUTES_ENDPOINTS = {
  ROOT: "/attributes",
  BY_ID: (id: string) => `/attributes/${id}`,
  VALUES: (id: string) => `/attributes/${id}/values`,
} as const;

export const VARIANTS_ENDPOINTS = {
  ROOT: "/variants",
  BY_PRODUCT: (productId: string) => `/variants/product/${productId}`,
  BY_ID: (id: string) => `/variants/${id}`,
} as const;

export const VARIANT_PRICES_ENDPOINTS = {
  ROOT: "/variant-prices",
  BY_PRODUCT: (productId: string) => `/variant-prices/product/${productId}`,
  BY_VARIANT: (variantId: string) => `/variant-prices/variant/${variantId}`,
  BY_ID: (id: string) => `/variant-prices/${id}`,
} as const;

export const PRODUCT_IMAGES_ENDPOINTS = {
  ROOT: "/product-images",
  BY_PRODUCT: (productId: string) => `/product-images/product/${productId}`,
  BY_ID: (id: string) => `/product-images/${id}`,
} as const;

export const VARIANT_IMAGES_ENDPOINTS = {
  ROOT: "/variant-images",
  BY_VARIANT: (variantId: string) => `/variant-images/variant/${variantId}`,
  BY_ID: (id: string) => `/variant-images/${id}`,
} as const;

export const PRODUCT_ATTRIBUTES_ENDPOINTS = {
  ROOT: "/product-attributes",
  BY_PRODUCT: (productId: string) => `/product-attributes/product/${productId}`,
  BY_ID: (id: string) => `/product-attributes/${id}`,
} as const;

export const PRODUCT_STATUSES_ENDPOINTS = {
  ROOT: "/product-statuses",
  BY_PRODUCT: (productId: string) => `/product-statuses/product/${productId}`,
} as const;
