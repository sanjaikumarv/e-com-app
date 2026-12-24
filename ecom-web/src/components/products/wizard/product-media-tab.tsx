"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import { getApiErrorMessage } from "@/src/utils";
import {
  useCreateProductImage,
  useDeleteProductImage,
  useProductImages,
} from "../api";
import {
  productImageFormSchema,
  type ProductImageFormValues,
} from "../schemas/product-schemas";

interface ProductMediaTabProps {
  productId: string;
}

export function ProductMediaTab({ productId }: ProductMediaTabProps) {
  const { data: images = [], isLoading } = useProductImages(productId);
  const createImage = useCreateProductImage(productId);
  const deleteImage = useDeleteProductImage(productId);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProductImageFormValues>({
    resolver: zodResolver(productImageFormSchema),
    defaultValues: { url: "", altText: "", isPrimary: false },
  });

  const onSubmit = async (values: ProductImageFormValues) => {
    setServerError(null);
    try {
      await createImage.mutateAsync({
        productId,
        url: values.url.trim(),
        altText: values.altText?.trim() || undefined,
        isPrimary: values.isPrimary,
        sortOrder: images.length,
      });
      form.reset({ url: "", altText: "", isPrimary: false });
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to upload product image."));
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <h4 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Add Product Gallery Image
        </h4>
        {serverError && <Alert variant="error">{serverError}</Alert>}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-2 grid grid-cols-1 items-start gap-3 md:grid-cols-12"
          noValidate
        >
          <div className="md:col-span-5">
            <Input
              placeholder="Image URL (https://...) *"
              error={form.formState.errors.url?.message}
              {...form.register("url")}
            />
          </div>
          <div className="md:col-span-4">
            <Input
              placeholder="Alt text (e.g. Front angle)"
              error={form.formState.errors.altText?.message}
              {...form.register("altText")}
            />
          </div>
          <label className="flex h-10 items-center gap-2 text-xs font-medium text-zinc-700 md:col-span-2 dark:text-zinc-300">
            <input
              type="checkbox"
              {...form.register("isPrimary")}
              className="h-4 w-4 rounded border-zinc-300"
            />
            Primary image
          </label>
          <div className="md:col-span-1">
            <Button
              type="submit"
              size="sm"
              className="h-10 w-full"
              disabled={createImage.isPending}
            >
              <PlusIcon width={14} height={14} />
            </Button>
          </div>
        </form>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-500">Loading product gallery...</p>
      ) : images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          No images uploaded yet. Add high-resolution product images above.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="group overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="relative aspect-square bg-zinc-100 dark:bg-zinc-900">
                <img
                  src={img.url}
                  alt={img.altText || "Product image"}
                  className="h-full w-full object-cover"
                />
                {img.isPrimary && (
                  <div className="absolute top-2 left-2">
                    <Badge variant="success">Primary</Badge>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <span className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                  {img.altText || "Gallery image"}
                </span>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteImage.mutate(img.id)}
                  disabled={deleteImage.isPending}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
