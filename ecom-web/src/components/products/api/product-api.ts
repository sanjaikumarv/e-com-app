import { PRODUCT_API_ENDPOINTS } from "@/src/constants";
import { deleter, fetcher, mutator, updater } from "@/src/lib/api-functions";
import type {
  AssignVariantAttributePayload,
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
      PRODUCT_API_ENDPOINTS.PRODUCTS.LIST,
      params,
    ),
  getAllProducts: () => fetcher<Product[]>(PRODUCT_API_ENDPOINTS.PRODUCTS.ROOT),
  getProductById: (id: string) =>
    fetcher<Product>(PRODUCT_API_ENDPOINTS.PRODUCTS.BY_ID(id)),
  createProduct: (payload: CreateProductPayload) =>
    mutator<CreateProductPayload, Product>(
      PRODUCT_API_ENDPOINTS.PRODUCTS.ROOT,
      payload,
    ),
  updateProduct: (id: string, payload: UpdateProductPayload) =>
    updater<UpdateProductPayload, Product>(
      PRODUCT_API_ENDPOINTS.PRODUCTS.BY_ID(id),
      payload,
    ),
  deleteProduct: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_API_ENDPOINTS.PRODUCTS.BY_ID(id)),
};

export const categoryApi = {
  listCategories: (params: ListCategoriesParams = {}) =>
    mutator<ListCategoriesParams, PaginatedResponse<Category>>(
      PRODUCT_API_ENDPOINTS.CATEGORIES.LIST,
      params,
    ),
  getAllCategories: () =>
    fetcher<Category[]>(PRODUCT_API_ENDPOINTS.CATEGORIES.ROOT),
  getCategoryById: (id: string) =>
    fetcher<Category>(PRODUCT_API_ENDPOINTS.CATEGORIES.BY_ID(id)),
  createCategory: (payload: CreateCategoryPayload) =>
    mutator<CreateCategoryPayload, Category>(
      PRODUCT_API_ENDPOINTS.CATEGORIES.ROOT,
      payload,
    ),
  updateCategory: (id: string, payload: UpdateCategoryPayload) =>
    updater<UpdateCategoryPayload, Category>(
      PRODUCT_API_ENDPOINTS.CATEGORIES.BY_ID(id),
      payload,
    ),
  deleteCategory: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_API_ENDPOINTS.CATEGORIES.BY_ID(id)),
};

export const brandApi = {
  getAllBrands: () => fetcher<Brand[]>(PRODUCT_API_ENDPOINTS.BRANDS.ROOT),
  getBrandById: (id: string) =>
    fetcher<Brand>(PRODUCT_API_ENDPOINTS.BRANDS.BY_ID(id)),
  createBrand: (payload: CreateBrandPayload) =>
    mutator<CreateBrandPayload, Brand>(
      PRODUCT_API_ENDPOINTS.BRANDS.ROOT,
      payload,
    ),
  updateBrand: (id: string, payload: UpdateBrandPayload) =>
    updater<UpdateBrandPayload, Brand>(
      PRODUCT_API_ENDPOINTS.BRANDS.BY_ID(id),
      payload,
    ),
  deleteBrand: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_API_ENDPOINTS.BRANDS.BY_ID(id)),
};

export const attributeApi = {
  getAllAttributes: () =>
    fetcher<Attribute[]>(PRODUCT_API_ENDPOINTS.ATTRIBUTES.ROOT),
  getAttributeById: (id: string) =>
    fetcher<Attribute>(PRODUCT_API_ENDPOINTS.ATTRIBUTES.BY_ID(id)),
  createAttribute: (payload: CreateAttributePayload) =>
    mutator<CreateAttributePayload, Attribute>(
      PRODUCT_API_ENDPOINTS.ATTRIBUTES.ROOT,
      payload,
    ),
  updateAttribute: (id: string, payload: UpdateAttributePayload) =>
    updater<UpdateAttributePayload, Attribute>(
      PRODUCT_API_ENDPOINTS.ATTRIBUTES.BY_ID(id),
      payload,
    ),
  deleteAttribute: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_API_ENDPOINTS.ATTRIBUTES.BY_ID(id)),
  addAttributeValue: (id: string, payload: CreateAttributeValuePayload) =>
    mutator<CreateAttributeValuePayload, AttributeValue>(
      PRODUCT_API_ENDPOINTS.ATTRIBUTES.VALUES(id),
      payload,
    ),
};

export const variantApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductVariant[]>(
      PRODUCT_API_ENDPOINTS.VARIANTS.BY_PRODUCT(productId),
    ),
  getById: (id: string) =>
    fetcher<ProductVariant>(PRODUCT_API_ENDPOINTS.VARIANTS.BY_ID(id)),
  create: (payload: CreateVariantPayload) =>
    mutator<CreateVariantPayload, ProductVariant>(
      PRODUCT_API_ENDPOINTS.VARIANTS.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantPayload) =>
    updater<UpdateVariantPayload, ProductVariant>(
      PRODUCT_API_ENDPOINTS.VARIANTS.BY_ID(id),
      payload,
    ),
  assignAttribute: (id: string, payload: AssignVariantAttributePayload) =>
    mutator<AssignVariantAttributePayload, ProductVariant>(
      PRODUCT_API_ENDPOINTS.VARIANTS.ATTRIBUTES(id),
      payload,
    ),
  removeAttribute: (id: string, attributeValueId: string) =>
    deleter<ProductVariant>(
      PRODUCT_API_ENDPOINTS.VARIANTS.REMOVE_ATTRIBUTE(id, attributeValueId),
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(PRODUCT_API_ENDPOINTS.VARIANTS.BY_ID(id)),
};

export const variantPriceApi = {
  getByProduct: (productId: string) =>
    fetcher<VariantPrice[]>(
      PRODUCT_API_ENDPOINTS.VARIANT_PRICES.BY_PRODUCT(productId),
    ),
  getByVariant: (variantId: string) =>
    fetcher<VariantPrice[]>(
      PRODUCT_API_ENDPOINTS.VARIANT_PRICES.BY_VARIANT(variantId),
    ),
  create: (payload: CreateVariantPricePayload) =>
    mutator<CreateVariantPricePayload, VariantPrice>(
      PRODUCT_API_ENDPOINTS.VARIANT_PRICES.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantPricePayload) =>
    updater<UpdateVariantPricePayload, VariantPrice>(
      PRODUCT_API_ENDPOINTS.VARIANT_PRICES.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(
      PRODUCT_API_ENDPOINTS.VARIANT_PRICES.BY_ID(id),
    ),
};

export const productImageApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductImage[]>(
      PRODUCT_API_ENDPOINTS.PRODUCT_IMAGES.BY_PRODUCT(productId),
    ),
  create: (payload: CreateProductImagePayload) =>
    mutator<CreateProductImagePayload, ProductImage>(
      PRODUCT_API_ENDPOINTS.PRODUCT_IMAGES.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateProductImagePayload) =>
    updater<UpdateProductImagePayload, ProductImage>(
      PRODUCT_API_ENDPOINTS.PRODUCT_IMAGES.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(
      PRODUCT_API_ENDPOINTS.PRODUCT_IMAGES.BY_ID(id),
    ),
};

export const variantImageApi = {
  getByVariant: (variantId: string) =>
    fetcher<VariantImage[]>(
      PRODUCT_API_ENDPOINTS.VARIANT_IMAGES.BY_VARIANT(variantId),
    ),
  create: (payload: CreateVariantImagePayload) =>
    mutator<CreateVariantImagePayload, VariantImage>(
      PRODUCT_API_ENDPOINTS.VARIANT_IMAGES.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateVariantImagePayload) =>
    updater<UpdateVariantImagePayload, VariantImage>(
      PRODUCT_API_ENDPOINTS.VARIANT_IMAGES.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(
      PRODUCT_API_ENDPOINTS.VARIANT_IMAGES.BY_ID(id),
    ),
};

export const productAttributeApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductAttribute[]>(
      PRODUCT_API_ENDPOINTS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
    ),
  create: (payload: CreateProductAttributePayload) =>
    mutator<CreateProductAttributePayload, ProductAttribute>(
      PRODUCT_API_ENDPOINTS.PRODUCT_ATTRIBUTES.ROOT,
      payload,
    ),
  update: (id: string, payload: UpdateProductAttributePayload) =>
    updater<UpdateProductAttributePayload, ProductAttribute>(
      PRODUCT_API_ENDPOINTS.PRODUCT_ATTRIBUTES.BY_ID(id),
      payload,
    ),
  delete: (id: string) =>
    deleter<{ deleted: boolean }>(
      PRODUCT_API_ENDPOINTS.PRODUCT_ATTRIBUTES.BY_ID(id),
    ),
};

export const productStatusApi = {
  getByProduct: (productId: string) =>
    fetcher<ProductStatusHistory[]>(
      PRODUCT_API_ENDPOINTS.PRODUCT_STATUSES.BY_PRODUCT(productId),
    ),
  create: (payload: CreateProductStatusPayload) =>
    mutator<CreateProductStatusPayload, ProductStatusHistory>(
      PRODUCT_API_ENDPOINTS.PRODUCT_STATUSES.ROOT,
      payload,
    ),
};
