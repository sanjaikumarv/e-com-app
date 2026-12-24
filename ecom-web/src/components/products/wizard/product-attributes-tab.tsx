"use client";

import { useState } from "react";
import { Alert, Badge, Button } from "@/src/components/common";
import { getApiErrorMessage } from "@/src/utils";
import {
  useAllAttributes,
  useCreateProductAttribute,
  useDeleteProductAttribute,
  useProductAttributes,
  useProductStatuses,
} from "../api";
import { type SelectedSpec, SpecSelector } from "./spec-selector";

interface ProductAttributesTabProps {
  productId: string;
}

export function ProductAttributesTab({ productId }: ProductAttributesTabProps) {
  const { data: productAttrs = [] } = useProductAttributes(productId);
  const { data: allAttributes = [] } = useAllAttributes();
  const { data: statusHistory = [] } = useProductStatuses(productId);
  const createProductAttr = useCreateProductAttribute(productId);
  const deleteProductAttr = useDeleteProductAttribute(productId);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleAddSpec = async (spec: SelectedSpec) => {
    setServerError(null);
    try {
      await createProductAttr.mutateAsync({
        productId,
        ...(spec.attributeValueId
          ? { attributeValueId: spec.attributeValueId }
          : { name: spec.name, value: spec.value }),
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to add specification."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <h4 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Add Product Specification
        </h4>
        <p className="mb-3 text-xs text-zinc-500">
          Reuse an existing attribute/value or type a new one — saved attributes
          immediately appear for variants too.
        </p>
        {serverError && <Alert variant="error">{serverError}</Alert>}
        <SpecSelector
          attributes={allAttributes}
          onAddSpec={handleAddSpec}
          submitLabel="+ Add Product Spec"
          isSubmitting={createProductAttr.isPending}
        />
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Product Specifications ({productAttrs.length})
        </h4>
        {productAttrs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No specifications added yet.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {productAttrs.map((pa) => (
              <div
                key={pa.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {pa.attributeValue?.attribute?.name ??
                      pa.attribute?.name ??
                      "Spec"}
                  </span>
                  <Badge variant="neutral">
                    {pa.attributeValue?.displayValue ??
                      pa.attributeValue?.value ??
                      pa.customValue ??
                      "—"}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteProductAttr.mutate(pa.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Listing Status Audit Trail
        </h4>
        {statusHistory.length === 0 ? (
          <p className="text-xs text-zinc-500">No status changes recorded.</p>
        ) : (
          <div className="space-y-1.5">
            {statusHistory.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800"
              >
                <Badge variant="neutral">{s.status}</Badge>
                <span className="text-zinc-500">
                  {new Date(s.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
