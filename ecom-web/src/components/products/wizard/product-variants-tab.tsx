"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Input } from "@/src/components/common";
import {
  type Attribute,
  type ProductVariant,
  type VariantSpecInput,
  WEIGHT_UNIT,
} from "@/src/types";
import { getApiErrorMessage } from "@/src/utils";
import {
  useAllAttributes,
  useAssignVariantAttribute,
  useCreateVariant,
  useCreateVariantImage,
  useCreateVariantPrice,
  useDeleteVariant,
  useDeleteVariantImage,
  useProductVariants,
  useRemoveVariantAttribute,
  useVariantImages,
  useVariantPricesByProduct,
} from "../api";
import {
  variantFormSchema,
  type VariantFormValues,
} from "../schemas/product-schemas";
import { type SelectedSpec, SpecSelector } from "./spec-selector";

interface VariantImagesRowProps {
  variantId: string;
}

function VariantImagesRow({ variantId }: VariantImagesRowProps) {
  const { data: images = [] } = useVariantImages(variantId);
  const createImage = useCreateVariantImage(variantId);
  const deleteImage = useDeleteVariantImage(variantId);
  const [url, setUrl] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const handleAdd = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setErr("Image URL is required");
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      setErr("Enter a valid URL");
      return;
    }
    setErr(null);
    await createImage.mutateAsync({ variantId, url: trimmed });
    setUrl("");
  };

  return (
    <div className="mt-3 space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-[220px] flex-1">
          <Input
            placeholder="Variant image URL (https://...)"
            value={url}
            error={err ?? undefined}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="h-10"
          onClick={handleAdd}
          disabled={createImage.isPending}
        >
          Add Variant Image
        </Button>
      </div>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img) => (
            <div
              key={img.id}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <img
                src={img.url}
                alt={img.altText || "Variant"}
                className="h-8 w-8 rounded object-cover"
              />
              <button
                type="button"
                onClick={() => deleteImage.mutate(img.id)}
                className="text-red-600 hover:underline"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface VariantSpecsRowProps {
  productId: string;
  variant: ProductVariant;
  attributes: Attribute[];
}

function VariantSpecsRow({
  productId,
  variant,
  attributes,
}: VariantSpecsRowProps) {
  const assignAttr = useAssignVariantAttribute(productId);
  const removeAttr = useRemoveVariantAttribute(productId);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleAssignSpec = async (spec: SelectedSpec) => {
    setServerError(null);
    try {
      await assignAttr.mutateAsync({
        variantId: variant.id,
        payload: spec.attributeValueId
          ? { attributeValueId: spec.attributeValueId }
          : { name: spec.name, value: spec.value },
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to assign spec."));
    }
  };

  return (
    <div className="mt-3 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      <SpecSelector
        attributes={attributes}
        onAddSpec={handleAssignSpec}
        submitLabel="+ Add Variant Spec"
        isSubmitting={assignAttr.isPending}
      />

      {(variant.attributeValues?.length ?? 0) > 0 && (
        <div className="flex flex-wrap gap-2">
          {variant.attributeValues?.map((av) => (
            <span
              key={av.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {av.attribute?.name ??
                  av.attributeValue?.attribute?.name ??
                  "Spec"}
                :
              </span>
              <span className="text-zinc-900 dark:text-zinc-100">
                {av.attributeValue?.displayValue ||
                  av.attributeValue?.value ||
                  av.customValue ||
                  "—"}
              </span>
              <button
                type="button"
                onClick={() =>
                  av.attributeValueId &&
                  removeAttr.mutate({
                    variantId: variant.id,
                    attributeValueId: av.attributeValueId,
                  })
                }
                className="ml-1 text-red-600 hover:underline"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface PendingVariantSpec extends VariantSpecInput {
  attributeValueId?: string;
}

interface ProductVariantsTabProps {
  productId: string;
}

export function ProductVariantsTab({ productId }: ProductVariantsTabProps) {
  const { data: variants = [], isLoading } = useProductVariants(productId);
  const { data: prices = [] } = useVariantPricesByProduct(productId);
  const { data: allAttributes = [] } = useAllAttributes();
  const createVariant = useCreateVariant(productId);
  const deleteVariant = useDeleteVariant(productId);
  const createPrice = useCreateVariantPrice(productId);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingSpecs, setPendingSpecs] = useState<PendingVariantSpec[]>([]);

  const [expandedPanel, setExpandedPanel] = useState<{
    variantId: string;
    type: "images" | "specs";
  } | null>(null);

  const form = useForm<VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: {
      title: "",
      sku: "",
      barcode: "",
      weight: "",
      weightUnit: WEIGHT_UNIT.G,
      price: "",
      compareAtPrice: "",
      imageUrl: "",
      isDefault: false,
    },
  });

  const handleAddDraftSpec = (spec: SelectedSpec) => {
    setPendingSpecs((prev) => [
      ...prev.filter((s) => s.name.toLowerCase() !== spec.name.toLowerCase()),
      {
        name: spec.name,
        value: spec.value,
        attributeValueId: spec.attributeValueId,
      },
    ]);
  };

  const handleRemoveDraftSpec = (name: string) => {
    setPendingSpecs((prev) => prev.filter((s) => s.name !== name));
  };

  const onSubmit = async (values: VariantFormValues) => {
    setServerError(null);

    const existingIds = pendingSpecs
      .map((s) => s.attributeValueId)
      .filter((id): id is string => Boolean(id));
    const newSpecs = pendingSpecs
      .filter((s) => !s.attributeValueId)
      .map(({ name, value }) => ({ name, value }));

    try {
      const created = await createVariant.mutateAsync({
        productId,
        title: values.title.trim(),
        sku: values.sku.trim(),
        barcode: values.barcode?.trim() || undefined,
        weight: values.weight ? Number(values.weight) : undefined,
        weightUnit: values.weight ? values.weightUnit : undefined,
        isDefault: values.isDefault,
        imageUrl: values.imageUrl?.trim() || undefined,
        attributeValueIds: existingIds.length > 0 ? existingIds : undefined,
        specs: newSpecs.length > 0 ? newSpecs : undefined,
      });

      if (values.price && created?.data?.id) {
        await createPrice.mutateAsync({
          varientId: productId,
          variantId: created.data.id,
          price: Number(values.price),
          compareAtPrice: values.compareAtPrice
            ? Number(values.compareAtPrice)
            : undefined,
          isLatest: true,
        });
      }

      form.reset();
      setPendingSpecs([]);
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to create variant."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <h4 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Add Variation (e.g. Samsung S23 6GB vs S23 Ultra 8GB)
        </h4>
        {serverError && <Alert variant="error">{serverError}</Alert>}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-2 space-y-3"
          noValidate
        >
          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
            <Input
              label="Variant Title *"
              placeholder="e.g. Samsung S23 / Red / 6GB RAM"
              error={form.formState.errors.title?.message}
              {...form.register("title")}
            />
            <Input
              label="Variant SKU *"
              placeholder="e.g. S23-RED-6GB"
              error={form.formState.errors.sku?.message}
              {...form.register("sku")}
            />
            <Input
              label="Barcode / EAN"
              placeholder="Optional"
              error={form.formState.errors.barcode?.message}
              {...form.register("barcode")}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-5">
            <Input
              label="Selling Price"
              type="number"
              step="0.01"
              placeholder="999.00"
              error={form.formState.errors.price?.message}
              {...form.register("price")}
            />
            <Input
              label="MRP (Compare At)"
              type="number"
              step="0.01"
              placeholder="1099.00"
              error={form.formState.errors.compareAtPrice?.message}
              {...form.register("compareAtPrice")}
            />
            <Input
              label="Weight"
              type="number"
              step="0.01"
              placeholder="168"
              error={form.formState.errors.weight?.message}
              {...form.register("weight")}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Unit
              </label>
              <select
                {...form.register("weightUnit")}
                className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                {Object.values(WEIGHT_UNIT).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Variant Image URL"
              placeholder="https://..."
              error={form.formState.errors.imageUrl?.message}
              {...form.register("imageUrl")}
            />
          </div>

          <div className="space-y-2 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Variant Specifications (pick existing or add new)
            </p>
            <SpecSelector
              attributes={allAttributes}
              onAddSpec={handleAddDraftSpec}
              submitLabel="+ Queue Spec"
            />
            {pendingSpecs.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {pendingSpecs.map((spec) => (
                  <span
                    key={spec.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
                  >
                    <span className="font-semibold">{spec.name}:</span>
                    <span>{spec.value}</span>
                    {spec.attributeValueId && (
                      <span className="text-[10px] text-blue-500">(reused)</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveDraftSpec(spec.name)}
                      className="ml-1 text-red-600 hover:underline"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                {...form.register("isDefault")}
                className="h-4 w-4 rounded border-zinc-300"
              />
              Set as default variant
            </label>
            <Button
              type="submit"
              size="sm"
              disabled={createVariant.isPending || createPrice.isPending}
            >
              {createVariant.isPending ? "Saving..." : "Add Variant"}
            </Button>
          </div>
        </form>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Configured Variants ({variants.length})
        </h4>
        {isLoading ? (
          <p className="text-sm text-zinc-500">Loading variants...</p>
        ) : variants.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No variants added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {variants.map((v) => {
              const latestPrice = prices.find(
                (p) => p.variantId === v.id && p.isLatest,
              );
              const isImagesOpen =
                expandedPanel?.variantId === v.id &&
                expandedPanel.type === "images";
              const isSpecsOpen =
                expandedPanel?.variantId === v.id &&
                expandedPanel.type === "specs";

              return (
                <div
                  key={v.id}
                  className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {v.images?.[0]?.url && (
                        <img
                          src={v.images[0].url}
                          alt={v.title}
                          className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                        />
                      )}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {v.title}
                          </span>
                          {v.isDefault && (
                            <Badge variant="success">Default</Badge>
                          )}
                          <Badge variant={v.isActive ? "success" : "neutral"}>
                            {v.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-xs text-zinc-500">
                          SKU: {v.sku}
                          {v.weight
                            ? ` • ${v.weight} ${v.weightUnit ?? ""}`
                            : ""}
                        </p>
                        {(v.attributeValues?.length ?? 0) > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {v.attributeValues?.map((av) => (
                              <Badge key={av.id} variant="neutral">
                                {av.attribute?.name ??
                                  av.attributeValue?.attribute?.name ??
                                  "Spec"}
                                :{" "}
                                {av.attributeValue?.displayValue ||
                                  av.attributeValue?.value ||
                                  av.customValue ||
                                  "—"}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {latestPrice && (
                        <div className="mr-2 text-right">
                          <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {latestPrice.currency}{" "}
                            {Number(latestPrice.price).toFixed(2)}
                          </div>
                          {latestPrice.compareAtPrice != null && (
                            <div className="text-xs text-zinc-400 line-through">
                              {Number(latestPrice.compareAtPrice).toFixed(2)}
                            </div>
                          )}
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setExpandedPanel(
                            isSpecsOpen
                              ? null
                              : { variantId: v.id, type: "specs" },
                          )
                        }
                      >
                        {isSpecsOpen ? "Hide Specs" : "Add Specs"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setExpandedPanel(
                            isImagesOpen
                              ? null
                              : { variantId: v.id, type: "images" },
                          )
                        }
                      >
                        {isImagesOpen ? "Hide Images" : "Images"}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => deleteVariant.mutate(v.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>

                  {isSpecsOpen && (
                    <VariantSpecsRow
                      productId={productId}
                      variant={v}
                      attributes={allAttributes}
                    />
                  )}
                  {isImagesOpen && <VariantImagesRow variantId={v.id} />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
