"use client";

import { useMemo } from "react";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";
import {
  Alert,
  Badge,
  Button,
  Card,
  DashboardHeader,
  DataTable,
  Input,
} from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import {
  PRODUCT_STATUS,
  type Brand,
  type Category,
  type Product,
  type ProductStatus,
} from "@/src/types";
import { getApiErrorMessage } from "@/src/utils";
import {
  useAllBrands,
  useAllCategories,
  useDeleteProduct,
  useProductsList,
  useUpdateProduct,
} from "./api";
import { AttributesManagement } from "./attributes-management";
import { BrandsManagement } from "./brands-management";
import { CategoriesManagement } from "./categories-management";
import { type CatalogTab, useProductsManagementState } from "./hooks";
import { ProductListingWizard } from "./product-listing-wizard";

const STATUS_BADGE_VARIANT: Record<
  ProductStatus,
  "success" | "warning" | "neutral"
> = {
  [PRODUCT_STATUS.ACTIVE]: "success",
  [PRODUCT_STATUS.DRAFT]: "warning",
  [PRODUCT_STATUS.ARCHIVED]: "neutral",
};

const CATALOG_TABS: { id: CatalogTab; label: string }[] = [
  { id: "products", label: "My Listings" },
  { id: "categories", label: "Category Tree" },
  { id: "brands", label: "Brands" },
  { id: "attributes", label: "Specifications & Attributes" },
];

export function ProductsManagement() {
  const {
    activeTab,
    setActiveTab,
    search,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    brandFilter,
    page,
    setPage,
    wizardOpen,
    wizardProduct,
    wizardSection,
    handleSearchChange,
    handleStatusChange,
    handleCategoryChange,
    handleBrandChange,
    openCreateWizard,
    openEditWizard,
    closeWizard,
  } = useProductsManagementState();

  const { data, isLoading, isError, error } = useProductsList({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    categoryId: categoryFilter || undefined,
    brandId: brandFilter || undefined,
  });

  const { data: categories = [] } = useAllCategories();
  const { data: brands = [] } = useAllBrands();
  const deleteProduct = useDeleteProduct();
  const updateProduct = useUpdateProduct();

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const brandMap = useMemo(() => {
    const map = new Map<string, Brand>();
    for (const b of brands) map.set(b.id, b);
    return map;
  }, [brands]);

  const getCategoryPath = (categoryId: string) => {
    const cat = categoryMap.get(categoryId);
    if (!cat) return "Uncategorized";
    if (!cat.parentId) return cat.name;
    const parent = categoryMap.get(cat.parentId);
    return parent ? `${parent.name} › ${cat.name}` : cat.name;
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product listing permanently?")) return;
    await deleteProduct.mutateAsync(id);
  };

  const handleQuickStatusToggle = async (product: Product) => {
    const nextStatus =
      product.status === PRODUCT_STATUS.ACTIVE
        ? PRODUCT_STATUS.ARCHIVED
        : PRODUCT_STATUS.ACTIVE;
    await updateProduct.mutateAsync({
      id: product.id,
      payload: { status: nextStatus },
    });
  };

  const products = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<LegacyColumnDef<Product, unknown>[]>(
    () => [
      {
        id: "product",
        header: "Listing / SKU",
        cell: ({ row }) => {
          const item = row.original;
          const brand = item.brandId ? brandMap.get(item.brandId) : undefined;
          const primaryImage = item.images?.[0]?.url;
          return (
            <div className="flex items-center gap-3">
              {primaryImage ? (
                <img
                  src={primaryImage}
                  alt={item.name}
                  className="h-11 w-11 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
                  IMG
                </div>
              )}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditWizard(item, "vital")}
                    className="text-left font-semibold text-zinc-900 hover:text-blue-600 dark:text-zinc-100"
                  >
                    {item.name}
                  </button>
                  {item.isFeatured && <Badge variant="success">Featured</Badge>}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono">SKU: {item.sku}</span>
                  <span>•</span>
                  <span>{getCategoryPath(item.categoryId)}</span>
                  {brand && (
                    <>
                      <span>•</span>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {brand.name}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "pricing",
        header: "Price & MRP",
        cell: ({ row }) => {
          const item = row.original;
          const price = Number(item.basePrice);
          const mrp =
            item.compareAtPrice != null ? Number(item.compareAtPrice) : null;
          const discount =
            mrp && mrp > price
              ? Math.round(((mrp - price) / mrp) * 100)
              : null;
          return (
            <div className="space-y-0.5">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                {item.currency || "USD"} {price.toFixed(2)}
              </div>
              {mrp != null && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-zinc-400 line-through">
                    {mrp.toFixed(2)}
                  </span>
                  {discount && discount > 0 && (
                    <span className="font-semibold text-green-600">
                      {discount}% off
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <Badge variant={STATUS_BADGE_VARIANT[item.status]}>
              {item.status}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "Manage",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openEditWizard(item, "vital")}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openEditWizard(item, "variants")}
              >
                Variants
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openEditWizard(item, "media")}
              >
                Images
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleQuickStatusToggle(item)}
                disabled={updateProduct.isPending}
              >
                {item.status === PRODUCT_STATUS.ACTIVE ? "Archive" : "Publish"}
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleDelete(item.id)}
                disabled={deleteProduct.isPending}
              >
                Delete
              </Button>
            </div>
          );
        },
      },
    ],
    [brandMap, categoryMap, deleteProduct.isPending, updateProduct.isPending],
  );

  if (wizardOpen) {
    return (
      <ProductListingWizard
        product={wizardProduct}
        initialSection={wizardSection}
        categories={categories}
        brands={brands}
        onClose={closeWizard}
      />
    );
  }

  const activeCount = products.filter(
    (p) => p.status === PRODUCT_STATUS.ACTIVE,
  ).length;
  const draftCount = products.filter(
    (p) => p.status === PRODUCT_STATUS.DRAFT,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardHeader
          label="Seller Catalog Hub"
          description="Manage product listings, category hierarchy, brands, specifications, variants, and gallery media."
        />
        {activeTab === "products" && (
          <Button
            onClick={openCreateWizard}
            className="inline-flex items-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            Add New Listing
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        {CATALOG_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "categories" && <CategoriesManagement />}
      {activeTab === "brands" && <BrandsManagement />}
      {activeTab === "attributes" && <AttributesManagement />}

      {activeTab === "products" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">
                Total Listings
              </p>
              <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                {pagination?.total ?? products.length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">
                Active (Page)
              </p>
              <p className="mt-1 text-2xl font-bold text-green-600">
                {activeCount}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">
                Drafts (Page)
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {draftCount}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">Categories</p>
              <p className="mt-1 text-2xl font-bold text-blue-600">
                {categories.length}
              </p>
            </Card>
          </div>

          <Card className="p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <Input
                placeholder="Search title, SKU, or slug..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              <select
                value={statusFilter}
                onChange={(e) =>
                  handleStatusChange(e.target.value as ProductStatus | "")
                }
                className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">All Statuses</option>
                <option value={PRODUCT_STATUS.ACTIVE}>Active</option>
                <option value={PRODUCT_STATUS.DRAFT}>Draft</option>
                <option value={PRODUCT_STATUS.ARCHIVED}>Archived</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryPath(cat.id)}
                  </option>
                ))}
              </select>
              <select
                value={brandFilter}
                onChange={(e) => handleBrandChange(e.target.value)}
                className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {isError && (
            <Alert variant="error">
              {getApiErrorMessage(error, "Failed to load products.")}
            </Alert>
          )}

          <DataTable
            columns={columns}
            data={products}
            isLoading={isLoading}
            pagination={pagination}
            onPageChange={setPage}
            emptyMessage='No product listings found. Click "Add New Listing" to create one.'
          />
        </div>
      )}
    </div>
  );
}
