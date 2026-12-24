import { PRODUCT_API_BASE_URL } from "../../lib/env";

function createServiceEndpoints(baseUrl: string) {
  return {
    ROOT: baseUrl,
    endpoint: (path: string) => `${baseUrl}/api${path}`,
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
    ATTRIBUTES: (id: string) =>
      productService.endpoint(`/variants/${id}/attributes`),
    REMOVE_ATTRIBUTE: (id: string, attributeValueId: string) =>
      productService.endpoint(
        `/variants/${id}/attributes/${attributeValueId}`,
      ),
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
