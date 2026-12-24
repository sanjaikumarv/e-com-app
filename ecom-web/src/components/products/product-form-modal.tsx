"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Input } from "@/src/components/common";
import PopupModalWrapper from "@/src/components/common/popup-modal-wrapper";
import {
  PRODUCT_STATUS,
  type Brand,
  type Category,
  type CreateProductPayload,
  type Product,
  type ProductStatus,
} from "@/src/types";
import {
  useCreateProduct,
  useUpdateProduct,
} from "./api";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  categories: Category[];
  brands: Brand[];
}

export function ProductFormModal({
  isOpen,
  onClose,
  product,
  categories,
  brands,
}: ProductFormModalProps) {
  const isEdit = Boolean(product);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [status, setStatus] = useState<ProductStatus>(PRODUCT_STATUS.DRAFT);
  const [shortDescription, setShortDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setSlug(product.slug);
      setSku(product.sku);
      setCategoryId(product.categoryId);
      setBrandId(product.brandId ?? "");
      setBasePrice(String(product.basePrice));
      setCompareAtPrice(
        product.compareAtPrice != null ? String(product.compareAtPrice) : "",
      );
      setStatus(product.status);
      setShortDescription(product.shortDescription ?? "");
      setIsFeatured(product.isFeatured);
    } else {
      setName("");
      setSlug("");
      setSku("");
      setCategoryId(categories[0]?.id ?? "");
      setBrandId("");
      setBasePrice("");
      setCompareAtPrice("");
      setStatus(PRODUCT_STATUS.DRAFT);
      setShortDescription("");
      setIsFeatured(false);
    }
    setErrorMsg(null);
  }, [product, categories, isOpen]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit && !slug) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !slug.trim() || !sku.trim() || !categoryId) {
      setErrorMsg("Name, slug, SKU, and category are required.");
      return;
    }

    const parsedPrice = Number(basePrice);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setErrorMsg("Base price must be a valid non-negative number.");
      return;
    }

    const payload: CreateProductPayload = {
      name: name.trim(),
      slug: slug.trim(),
      sku: sku.trim(),
      categoryId,
      brandId: brandId || undefined,
      basePrice: parsedPrice,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      status,
      shortDescription: shortDescription.trim() || undefined,
      isFeatured,
    };

    try {
      if (isEdit && product) {
        await updateProduct.mutateAsync({ id: product.id, payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save product.";
      setErrorMsg(message);
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <PopupModalWrapper open={isOpen} onClose={onClose}>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        {isEdit ? "Edit Product" : "Create Product"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Product Name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Wireless Headphones"
            required
          />
          <Input
            label="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="wireless-headphones"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="SKU"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="WH-001"
            required
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value={PRODUCT_STATUS.DRAFT}>Draft</option>
              <option value={PRODUCT_STATUS.ACTIVE}>Active</option>
              <option value={PRODUCT_STATUS.ARCHIVED}>Archived</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Brand (Optional)
            </label>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">No brand</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Base Price"
            type="number"
            step="0.01"
            min="0"
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            placeholder="99.99"
            required
          />
          <Input
            label="Compare At Price (Optional)"
            type="number"
            step="0.01"
            min="0"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            placeholder="129.99"
          />
        </div>

        <Input
          label="Short Description"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Brief summary of the product"
        />

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          Featured product
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </Button>
        </div>
      </form>
    </PopupModalWrapper>
  );
}
