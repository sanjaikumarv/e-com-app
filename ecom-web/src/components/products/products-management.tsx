"use client";

import { useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  DashboardHeader,
  Input,
} from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import {
  PRODUCT_STATUS,
  type Product,
  type ProductStatus,
} from "@/src/types";
import {
  useAllBrands,
  useAllCategories,
  useDeleteProduct,
  useProductsList,
} from "./api";
import { AttributesManagement } from "./attributes-management";
import { BrandsManagement } from "./brands-management";
import { CategoriesManagement } from "./categories-management";
import { useProductsManagementState } from "./hooks";
import { ProductDetailsModal } from "./product-details-modal";
import { ProductFormModal } from "./product-form-modal";

const STATUS_BADGE_VARIANT: Record<
  ProductStatus,
  "success" | "warning" | "neutral"
> = {
  [PRODUCT_STATUS.ACTIVE]: "success",
  [PRODUCT_STATUS.DRAFT]: "warning",
  [PRODUCT_STATUS.ARCHIVED]: "neutral",
};

type CatalogTab = "products" | "categories" | "brands" | "attributes";

export function ProductsManagement() {
  const [activeTab, setActiveTab] = useState<CatalogTab>("products");
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);

  const {
    search,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    page,
    setPage,
    isModalOpen,
    editingProduct,
    handleSearchChange,
    handleStatusChange,
    handleCategoryChange,
    openCreateModal,
    openEditModal,
    closeModal,
  } = useProductsManagementState();

  const { data, isLoading, isError, error } = useProductsList({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    categoryId: categoryFilter || undefined,
  });

  const { data: categories = [] } = useAllCategories();
  const { data: brands = [] } = useAllBrands();
  const deleteProduct = useDeleteProduct();

  const handleCreate = openCreateModal;
  const handleEdit = openEditModal;

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }
    await deleteProduct.mutateAsync(id);
  };

  const products = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardHeader
          label="Catalog & Products"
          description="Manage products, categories, brands, attributes, variants, and images."
        />
        {activeTab === "products" && (
          <Button onClick={handleCreate} className="inline-flex items-center gap-2">
            <PlusIcon width={16} height={16} />
            Add Product
          </Button>
        )}
      </div>

      <div className="flex gap-2 border-b border-gray-200 pb-2">
        {(["products", "categories", "brands", "attributes"] as CatalogTab[]).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab}
            </button>
          ),
        )}
      </div>

      {activeTab === "categories" && <CategoriesManagement />}
      {activeTab === "brands" && <BrandsManagement />}
      {activeTab === "attributes" && <AttributesManagement />}

      {activeTab === "products" && (
        <>

      <Card className="p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            placeholder="Search by name, SKU, or slug..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) =>
              handleStatusChange(e.target.value as ProductStatus | "")
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value={PRODUCT_STATUS.ACTIVE}>Active</option>
            <option value={PRODUCT_STATUS.DRAFT}>Draft</option>
            <option value={PRODUCT_STATUS.ARCHIVED}>Archived</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : "Failed to load products."}
        </Alert>
      )}

      {isLoading ? (
        <Card className="p-8 text-center text-sm text-gray-500">
          Loading products...
        </Card>
      ) : products.length === 0 ? (
        <Card className="p-8 text-center text-sm text-gray-500">
          No products found. Click &quot;Add Product&quot; to create one.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col justify-between p-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                  </div>
                  <Badge variant={STATUS_BADGE_VARIANT[product.status]}>
                    {product.status}
                  </Badge>
                </div>

                {product.shortDescription && (
                  <p className="line-clamp-2 text-sm text-gray-600">
                    {product.shortDescription}
                  </p>
                )}

                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-lg font-bold text-gray-900">
                    {product.currency || "USD"} {Number(product.basePrice).toFixed(2)}
                  </span>
                  {product.compareAtPrice != null && (
                    <span className="text-xs text-gray-400 line-through">
                      {Number(product.compareAtPrice).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setDetailsProduct(product)}
                >
                  Details
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleEdit(product)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(product.id)}
                  disabled={deleteProduct.isPending}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <ProductFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        product={editingProduct}
        categories={categories}
        brands={brands}
      />

      <ProductDetailsModal
        product={detailsProduct}
        onClose={() => setDetailsProduct(null)}
      />
        </>
      )}
    </div>
  );
}
