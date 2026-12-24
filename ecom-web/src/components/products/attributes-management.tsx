"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import { ATTRIBUTE_TYPE } from "@/src/types";
import { getApiErrorMessage } from "@/src/utils";
import {
  useAddAttributeValue,
  useAllAttributes,
  useCreateAttribute,
  useDeleteAttribute,
} from "./api";
import {
  attributeFormSchema,
  type AttributeFormValues,
} from "./schemas/product-schemas";

export function AttributesManagement() {
  const {
    data: attributes = [],
    isLoading,
    isError,
    error,
  } = useAllAttributes();
  const createAttribute = useCreateAttribute();
  const deleteAttribute = useDeleteAttribute();
  const addAttributeValue = useAddAttributeValue();

  const [valueInputs, setValueInputs] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<AttributeFormValues>({
    resolver: zodResolver(attributeFormSchema),
    defaultValues: {
      name: "",
      code: "",
      type: ATTRIBUTE_TYPE.SELECT,
      isFilterable: true,
      isVariantAxis: false,
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = form;

  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue("name", val, { shouldValidate: true });
    setValue(
      "code",
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, ""),
      { shouldValidate: true },
    );
  };

  const onSubmit = async (values: AttributeFormValues) => {
    setServerError(null);
    try {
      await createAttribute.mutateAsync({
        name: values.name.trim(),
        code: values.code.trim(),
        type: values.type,
        isFilterable: values.isFilterable,
        isVariantAxis: values.isVariantAxis,
      });
      reset({
        name: "",
        code: "",
        type: ATTRIBUTE_TYPE.SELECT,
        isFilterable: true,
        isVariantAxis: false,
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to create attribute."));
    }
  };

  const handleAddValue = async (attributeId: string) => {
    const val = (valueInputs[attributeId] ?? "").trim();
    if (!val) return;
    await addAttributeValue.mutateAsync({
      id: attributeId,
      payload: { value: val },
    });
    setValueInputs((prev) => ({ ...prev, [attributeId]: "" }));
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this attribute?")) return;
    await deleteAttribute.mutateAsync(id);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="h-fit space-y-4 p-5 lg:col-span-4">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Create Specification Attribute
          </h3>
          <p className="text-xs text-zinc-500">
            Define product attributes (Color, RAM, Size, Material) and their
            allowed values.
          </p>
        </div>

        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <Input
            label="Attribute Name *"
            placeholder="e.g. Storage Capacity"
            error={errors.name?.message}
            {...register("name", { onChange: onNameChange })}
          />
          <Input
            label="Code *"
            placeholder="e.g. storage_capacity"
            error={errors.code?.message}
            {...register("code")}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Data Type
            </label>
            <select
              {...register("type")}
              className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              {Object.values(ATTRIBUTE_TYPE).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              {...register("isFilterable")}
              className="h-4 w-4 rounded border-zinc-300"
            />
            Show in storefront search filters
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              {...register("isVariantAxis")}
              className="h-4 w-4 rounded border-zinc-300"
            />
            Use as variant axis (e.g. Color / Size)
          </label>
          <Button
            type="submit"
            fullWidth
            disabled={createAttribute.isPending}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {createAttribute.isPending ? "Saving..." : "Create Attribute"}
          </Button>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-8">
        {isError && (
          <Alert variant="error">
            {getApiErrorMessage(error, "Failed to load attributes.")}
          </Alert>
        )}

        {isLoading ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            Loading attributes...
          </Card>
        ) : attributes.length === 0 ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            No attributes defined yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {attributes.map((attr) => (
              <Card key={attr.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {attr.name}
                    </h4>
                    <p className="font-mono text-xs text-zinc-500">
                      {attr.code}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="neutral">{attr.type}</Badge>
                    {attr.isVariantAxis && (
                      <Badge variant="success">Variant Axis</Badge>
                    )}
                  </div>
                </div>

                {attr.values && attr.values.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {attr.values.map((v) => (
                      <Badge key={v.id} variant="neutral">
                        {v.displayValue || v.value}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">No values added yet.</p>
                )}

                <div className="flex gap-2 pt-1">
                  <Input
                    placeholder="Add option value..."
                    value={valueInputs[attr.id] ?? ""}
                    onChange={(e) =>
                      setValueInputs((prev) => ({
                        ...prev,
                        [attr.id]: e.target.value,
                      }))
                    }
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-10"
                    onClick={() => handleAddValue(attr.id)}
                    disabled={addAttributeValue.isPending}
                  >
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    className="h-10"
                    onClick={() => handleDelete(attr.id)}
                    disabled={deleteAttribute.isPending}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
