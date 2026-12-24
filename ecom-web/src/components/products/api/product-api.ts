import {
  ATTRIBUTES_ENDPOINTS,
  BRANDS_ENDPOINTS,
  CATEGORIES_ENDPOINTS,
  PRODUCT_ATTRIBUTES_ENDPOINTS,
  PRODUCT_IMAGES_ENDPOINTS,
  PRODUCT_STATUSES_ENDPOINTS,
  PRODUCTS_ENDPOINTS,
  VARIANT_IMAGES_ENDPOINTS,
  VARIANT_PRICES_ENDPOINTS,
  VARIANTS_ENDPOINTS,
} from "@/src/constants";
import { deleter, fetcher, mutator, updater } from "@/src/lib/api-functions";
import type {
  Attribute,
  AttributeValue,
  Brand,
  Category,
  CreateAttributePayload,
  CreateAttributeValuePayload,
  CreateBrandPayload,
  CreateCategoryPayload,
  CreateProductAttributePayload,
  CreateProductImagePayload,
  CreateProductPayload,
  CreateProductStatusPayload,
  CreateVariantImagePayload,
  CreateVariantPayload,
  CreateVariantPricePayload,
  ListCategoriesParams,
  ListProductsParams,
  PaginatedResponse,
  Product,
  ProductAttribute,
  ProductImage,
  ProductStatusHistory,
  ProductVariant,
  UpdateAttributePayload,
  UpdateBrandPayload,
  UpdateCategoryPayload,
  UpdateProductAttributePayload,
  UpdateProductImagePayload,
  UpdateProductPayload,
  UpdateVariantImagePayload,
  UpdateVariantPayload,
  UpdateVariantPricePayload,
  VariantImage,
  VariantPrice,
} from "@/src/types";

export const productApi = {
  listProducts: (params: ListProductsParams = {}) =>
    mutator<ListProductsParams, PaginatedResponse<Product>>(
      PRODUCTS_ENDPOINTS.LIST,
      params,
    ),
  getAllProducts: () => fetcher<Product[]>(PRODUCTS_ENDPOINTS.ROOT),
  getProductById: (id: string) =>
    fetcher<Product>(PRODUCTS_ENDPOINTS.BY_ID(id)),
  createProduct: (payload: CreateProductPayload) =>
    mutator<CreateProductPayload, Product>(PRODUCTS_ENDPOINTS.ROOT, payload),
  updateProduct: (id: string, payload: UpdateProductPayload) =>
    updater<UpdateProductPayload, Product>(
      PRODUCTS_ENDPOINTS.BY_ID(id),
      payload,
    ),
  deleteProduct: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCTS_ENDPOINTS.BY_ID(id)),
};

export const categoryApi = {
  listCategories: (params: ListCategoriesParams = {}) =>
    mutator<ListCategoriesParams, PaginatedResponse<Category>>(
      CATEGORIES_ENDPOINTS.LIST,
      params,
    ),
  getAllCategories: () => fetcher<Category[]>(CATEGORIES_ENDPOINTS.ROOT),
  getCategoryById: (id: string) =>
    fetcher<Category>(CATEGORIES_ENDPOINTS.BY_ID(id)),
  createCategory: (payload: CreateCategoryPayload) =>
    mutator<CreateCategoryPayload, Category>(
      CATEGORIES_ENDPOINTS.ROOT,
      payload,
    ),
  updateCategory: (id: string, payload: UpdateCategoryPayload) =>
    updater<UpdateCategoryPayload, Category>(
      CATEGORIES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  deleteCategory: (id: string) =>
    deleter<{ deleted: boolean }>(CATEGORIES_ENDPOINTS.BY_ID(id)),
};

export const brandApi = {
  getAllBrands: () => fetcher<Brand[]>(BRANDS_ENDPOINTS.ROOT),
  getBrandById: (id: string) => fetcher<Brand>(BRANDS_ENDPOINTS.BY_ID(id)),
  createBrand: (payload: CreateBrandPayload) =>
    mutator<CreateBrandPayload, Brand>(BRANDS_ENDPOINTS.ROOT, payload),
  updateBrand: (id: string, payload: UpdateBrandPayload) =>
    updater<UpdateBrandPayload, Brand>(BRANDS_ENDPOINTS.BY_ID(id), payload),
  deleteBrand: (id: string) =>
    deleter<{ deleted: boolean }>(BRANDS_ENDPOINTS.BY_ID(id)),
};

export const attributeApi = {
  getAllAttributes: () => fetcher<Attribute[]>(ATTRIBUTES_ENDPOINTS.ROOT),
  getAttributeById: (id: string) =>
    fetcher<Attribute>(ATTRIBUTES_ENDPOINTS.BY_ID(id)),
  createAttribute: (payload: CreateAttributePayload) =>
    mutator<CreateAttributePayload, Attribute>(
      ATTRIBUTES_ENDPOINTS.ROOT,
      payload,
    ),
  updateAttribute: (id: string, payload: UpdateAttributePayload) =>
    updater<UpdateAttributePayload, Attribute>(
      ATTRIBUTES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  deleteAttribute: (id: string) =>
    deleter<{ deleted: boolean }>(ATTRIBUTES_ENDPOINTS.BY_ID(id)),
  addAttributeValue: (id: string, payload: CreateAttributeValuePayload) =>
    mutator<CreateAttributeValuePayload, AttributeValue>(
      ATTRIBUTES_ENDPOINTS.VALUES(id),
      payload,
    ),
};

export const variantApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductVariant[]>(VARIANTS_ENDPOINTS.BY_PRODUCT(productId)),
  getById: (id: string) => fetcher<ProductVariant>(VARIANTS_ENDPOINTS.BY_ID(id)),
  create: (payload: CreateVariantPayload) =>
    mutator<CreateVariantPayload, ProductVariant>(
      VARIANTS_ENDPOINTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantPayload) =>
    updater<UpdateVariantPayload, ProductVariant>(
      VARIANTS_ENDPOINTS.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(VARIANTS_ENDPOINTS.BY_ID(id)),
};

export const variantPriceApi = {
  getByProduct: (productId: string) =>
    fetcher<VariantPrice[]>(VARIANT_PRICES_ENDPOINTS.BY_PRODUCT(productId)),
  getByVariant: (variantId: string) =>
    fetcher<VariantPrice[]>(VARIANT_PRICES_ENDPOINTS.BY_VARIANT(variantId)),
  create: (payload: CreateVariantPricePayload) =>
    mutator<CreateVariantPricePayload, VariantPrice>(
      VARIANT_PRICES_ENDPOINTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantPricePayload) =>
    updater<UpdateVariantPricePayload, VariantPrice>(
      VARIANT_PRICES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(VARIANT_PRICES_ENDPOINTS.BY_ID(id)),
};

export const productImageApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductImage[]>(PRODUCT_IMAGES_ENDPOINTS.BY_PRODUCT(productId)),
  create: (payload: CreateProductImagePayload) =>
    mutator<CreateProductImagePayload, ProductImage>(
      PRODUCT_IMAGES_ENDPOINTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateProductImagePayload) =>
    updater<UpdateProductImagePayload, ProductImage>(
      PRODUCT_IMAGES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_IMAGES_ENDPOINTS.BY_ID(id)),
};

export const variantImageApi = {
  getByVariant: (variantId: string) =>
    fetcher<VariantImage[]>(VARIANT_IMAGES_ENDPOINTS.BY_VARIANT(variantId)),
  create: (payload: CreateVariantImagePayload) =>
    mutator<CreateVariantImagePayload, VariantImage>(
      VARIANT_IMAGES_ENDPOINTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantImagePayload) =>
    updater<UpdateVariantImagePayload, VariantImage>(
      VARIANT_IMAGES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(VARIANT_IMAGES_ENDPOINTS.BY_ID(id)),
};

export const productAttributeApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductAttribute[]>(PRODUCT_ATTRIBUTES_ENDPOINTS.BY_PRODUCT(productId)),
  create: (payload: CreateProductAttributePayload) =>
    mutator<CreateProductAttributePayload, ProductAttribute>(
      PRODUCT_ATTRIBUTES_ENDPOINTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateProductAttributePayload) =>
    updater<UpdateProductAttributePayload, ProductAttribute>(
      PRODUCT_ATTRIBUTES_ENDPOINTS.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_ATTRIBUTES_ENDPOINTS.BY_ID(id)),
};

export const productStatusApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductStatusHistory[]>(PRODUCT_STATUSES_ENDPOINTS.BY_PRODUCT(productId)),
  create: (payload: CreateProductStatusPayload) =>
    mutator<CreateProductStatusPayload, ProductStatusHistory>(
      PRODUCT_STATUSES_ENDPOINTS.ROOT,
      payload,
    ),
};
