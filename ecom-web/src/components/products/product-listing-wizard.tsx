"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import {
  PRODUCT_STATUS,
  type Brand,
  type Category,
  type CreateProductPayload,
  type Product,
} from "@/src/types";
import { getApiErrorMessage } from "@/src/utils";
import { useCreateProduct, useUpdateProduct } from "./api";
import {
  productFormSchema,
  type ProductFormValues,
} from "./schemas/product-schemas";
import { CategoryCascader } from "./wizard/category-cascader";
import { ProductAttributesTab } from "./wizard/product-attributes-tab";
import { ProductMediaTab } from "./wizard/product-media-tab";
import { ProductVariantsTab } from "./wizard/product-variants-tab";

export type WizardSection = "vital" | "attributes" | "variants" | "media";

interface ProductListingWizardProps {
  product: Product | null;
  initialSection?: WizardSection;
  categories: Category[];
  brands: Brand[];
  onClose: () => void;
}

const WIZARD_STEPS: { id: WizardSection; label: string; step: number }[] = [
  { id: "vital", label: "Category, Brand & Vital Info", step: 1 },
  { id: "attributes", label: "Specifications", step: 2 },
  { id: "variants", label: "Variants & Pricing", step: 3 },
  { id: "media", label: "Media Gallery", step: 4 },
];

export function ProductListingWizard({
  product: initialProduct,
  initialSection = "vital",
  categories,
  brands,
  onClose,
}: ProductListingWizardProps) {
  const [savedProduct, setSavedProduct] = useState<Product | null>(
    initialProduct,
  );
  const [activeSection, setActiveSection] =
    useState<WizardSection>(initialSection);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const isEdit = Boolean(savedProduct);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      sku: "",
      categoryId: "",
      brandId: "",
      status: PRODUCT_STATUS.DRAFT,
      basePrice: "",
      compareAtPrice: "",
      costPrice: "",
      currency: "USD",
      shortDescription: "",
      description: "",
      imageUrl: "",
      tagsText: "",
      isFeatured: false,
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = form;

  const selectedCategoryId = watch("categoryId");
  const watchedImageUrl = watch("imageUrl");

  useEffect(() => {
    setSavedProduct(initialProduct);
    setActiveSection(initialSection);
    if (initialProduct) {
      reset({
        name: initialProduct.name,
        slug: initialProduct.slug,
        sku: initialProduct.sku,
        categoryId: initialProduct.categoryId,
        brandId: initialProduct.brandId ?? "",
        status: initialProduct.status,
        basePrice: String(initialProduct.basePrice),
        compareAtPrice:
          initialProduct.compareAtPrice != null
            ? String(initialProduct.compareAtPrice)
            : "",
        costPrice:
          initialProduct.costPrice != null
            ? String(initialProduct.costPrice)
            : "",
        currency: initialProduct.currency || "USD",
        shortDescription: initialProduct.shortDescription ?? "",
        description: initialProduct.description ?? "",
        imageUrl: initialProduct.images?.[0]?.url ?? "",
        tagsText: initialProduct.tags?.join(", ") ?? "",
        isFeatured: initialProduct.isFeatured,
      });
    } else {
      reset({
        name: "",
        slug: "",
        sku: "",
        categoryId: "",
        brandId: "",
        status: PRODUCT_STATUS.DRAFT,
        basePrice: "",
        compareAtPrice: "",
        costPrice: "",
        currency: "USD",
        shortDescription: "",
        description: "",
        imageUrl: "",
        tagsText: "",
        isFeatured: false,
      });
    }
    setServerError(null);
    setSaveSuccess(null);
  }, [initialProduct, initialSection, reset]);

  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue("name", val, { shouldValidate: true });
    if (!isEdit && !getValues("slug")) {
      setValue(
        "slug",
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        { shouldValidate: true },
      );
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    setServerError(null);
    setSaveSuccess(null);

    const tags = values.tagsText
      ? values.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : undefined;

    const payload: CreateProductPayload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      sku: values.sku.trim(),
      categoryId: values.categoryId,
      brandId: values.brandId || undefined,
      basePrice: Number(values.basePrice),
      compareAtPrice: values.compareAtPrice
        ? Number(values.compareAtPrice)
        : undefined,
      costPrice: values.costPrice ? Number(values.costPrice) : undefined,
      currency: values.currency.trim() || "USD",
      status: values.status,
      shortDescription: values.shortDescription?.trim() || undefined,
      description: values.description?.trim() || undefined,
      imageUrl: values.imageUrl?.trim() || undefined,
      tags,
      isFeatured: values.isFeatured,
    };

    try {
      if (savedProduct) {
        const res = await updateProduct.mutateAsync({
          id: savedProduct.id,
          payload,
        });
        if (res.data) setSavedProduct(res.data);
        setSaveSuccess("Listing updated successfully.");
      } else {
        const res = await createProduct.mutateAsync(payload);
        if (res.data) {
          setSavedProduct(res.data);
          setSaveSuccess(
            "Listing created! You can now add specifications, variants, and gallery images.",
          );
          setActiveSection("attributes");
        }
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to save listing."));
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Button size="sm" variant="secondary" onClick={onClose}>
                ← Back to Listings
              </Button>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {savedProduct ? savedProduct.name : "Add New Product Listing"}
              </h2>
              {savedProduct && (
                <Badge
                  variant={
                    savedProduct.status === PRODUCT_STATUS.ACTIVE
                      ? "success"
                      : savedProduct.status === PRODUCT_STATUS.DRAFT
                        ? "warning"
                        : "neutral"
                  }
                >
                  {savedProduct.status}
                </Badge>
              )}
            </div>
            <p className="text-xs text-zinc-500">
              {savedProduct
                ? `SKU: ${savedProduct.sku} • Complete specifications, variants, and images below.`
                : "Step 1: Choose category, brand, and vital product info to unlock variants, attributes & media."}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-4 sm:grid-cols-4 dark:border-zinc-800">
          {WIZARD_STEPS.map((item) => {
            const locked = item.id !== "vital" && !savedProduct;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={locked}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                  active
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    : locked
                      ? "cursor-not-allowed border-zinc-100 bg-zinc-50 text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900/40"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    active
                      ? "bg-blue-600 text-white"
                      : locked
                        ? "bg-zinc-200 text-zinc-400"
                        : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  }`}
                >
                  {item.step}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {serverError && <Alert variant="error">{serverError}</Alert>}
      {saveSuccess && <Alert variant="success">{saveSuccess}</Alert>}

      {activeSection === "vital" && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Card className="p-5">
            <CategoryCascader
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={(id) =>
                setValue("categoryId", id, { shouldValidate: true })
              }
              error={errors.categoryId?.message}
            />
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="space-y-4 p-5 lg:col-span-2">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Vital Product Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Product Title *"
                  placeholder="e.g. Samsung Galaxy S23 5G"
                  error={errors.name?.message}
                  {...register("name", { onChange: onNameChange })}
                />
                <Input
                  label="URL Slug *"
                  placeholder="samsung-galaxy-s23-5g"
                  error={errors.slug?.message}
                  {...register("slug")}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Seller SKU *"
                  placeholder="SAM-S23-5G"
                  error={errors.sku?.message}
                  {...register("sku")}
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Brand
                  </label>
                  <select
                    {...register("brandId")}
                    className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <option value="">Unbranded / Generic</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Input
                label="Short Highlights"
                placeholder="Key highlights shown below product title"
                error={errors.shortDescription?.message}
                {...register("shortDescription")}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Full Product Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Detailed product features, box contents, warranty..."
                  {...register("description")}
                  className="block w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div className="space-y-2">
                <Input
                  label="Product Primary Image URL (Optional)"
                  placeholder="https://example.com/product-image.jpg"
                  error={errors.imageUrl?.message}
                  {...register("imageUrl")}
                />
                {watchedImageUrl && !errors.imageUrl && (
                  <img
                    src={watchedImageUrl}
                    alt="Product preview"
                    className="h-20 w-20 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                  />
                )}
              </div>

              <Input
                label="Search Tags (comma-separated)"
                placeholder="5g, smartphone, flagship, amoled"
                error={errors.tagsText?.message}
                {...register("tagsText")}
              />
            </Card>

            <div className="space-y-6">
              <Card className="space-y-4 p-5">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Pricing & Margin
                </h3>
                <Input
                  label="Selling Price *"
                  type="number"
                  step="0.01"
                  placeholder="799.00"
                  error={errors.basePrice?.message}
                  {...register("basePrice")}
                />
                <Input
                  label="MRP / Compare At Price"
                  type="number"
                  step="0.01"
                  placeholder="899.00"
                  error={errors.compareAtPrice?.message}
                  {...register("compareAtPrice")}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Cost Price"
                    type="number"
                    step="0.01"
                    placeholder="650.00"
                    error={errors.costPrice?.message}
                    {...register("costPrice")}
                  />
                  <Input
                    label="Currency *"
                    placeholder="USD"
                    error={errors.currency?.message}
                    {...register("currency")}
                  />
                </div>
              </Card>

              <Card className="space-y-4 p-5">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Listing Visibility
                </h3>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Listing Status
                  </label>
                  <select
                    {...register("status")}
                    className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <option value={PRODUCT_STATUS.DRAFT}>Draft</option>
                    <option value={PRODUCT_STATUS.ACTIVE}>Active (Live)</option>
                    <option value={PRODUCT_STATUS.ARCHIVED}>Archived</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    {...register("isFeatured")}
                    className="h-4 w-4 rounded border-zinc-300"
                  />
                  Promote as Featured Listing
                </label>
                <Button type="submit" fullWidth disabled={isPending}>
                  {isPending
                    ? "Saving Listing..."
                    : savedProduct
                      ? "Save Listing Changes"
                      : "Save & Continue to Attributes"}
                </Button>
              </Card>
            </div>
          </div>
        </form>
      )}

      {activeSection === "attributes" && savedProduct && (
        <Card className="p-5">
          <ProductAttributesTab productId={savedProduct.id} />
        </Card>
      )}

      {activeSection === "variants" && savedProduct && (
        <Card className="p-5">
          <ProductVariantsTab productId={savedProduct.id} />
        </Card>
      )}

      {activeSection === "media" && savedProduct && (
        <Card className="p-5">
          <ProductMediaTab productId={savedProduct.id} />
        </Card>
      )}
    </div>
  );
}
