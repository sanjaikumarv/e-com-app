"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import { getApiErrorMessage } from "@/src/utils";
import { useAllBrands, useCreateBrand, useDeleteBrand } from "./api";
import {
  brandFormSchema,
  type BrandFormValues,
} from "./schemas/product-schemas";

export function BrandsManagement() {
  const { data: brands = [], isLoading, isError, error } = useAllBrands();
  const createBrand = useCreateBrand();
  const deleteBrand = useDeleteBrand();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      logoUrl: "",
      websiteUrl: "",
      description: "",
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
      "slug",
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      { shouldValidate: true },
    );
  };

  const onSubmit = async (values: BrandFormValues) => {
    setServerError(null);
    try {
      await createBrand.mutateAsync({
        name: values.name.trim(),
        slug: values.slug.trim(),
        logoUrl: values.logoUrl?.trim() || undefined,
        websiteUrl: values.websiteUrl?.trim() || undefined,
        description: values.description?.trim() || undefined,
      });
      reset();
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to create brand."));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this brand?")) return;
    await deleteBrand.mutateAsync(id);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="h-fit space-y-4 p-5 lg:col-span-4">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Register Brand
          </h3>
          <p className="text-xs text-zinc-500">
            Add verified brands for your catalog listings.
          </p>
        </div>

        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <Input
            label="Brand Name *"
            placeholder="e.g. Samsung"
            error={errors.name?.message}
            {...register("name", { onChange: onNameChange })}
          />
          <Input
            label="Slug *"
            placeholder="e.g. samsung"
            error={errors.slug?.message}
            {...register("slug")}
          />
          <Input
            label="Logo URL (Optional)"
            placeholder="https://..."
            error={errors.logoUrl?.message}
            {...register("logoUrl")}
          />
          <Input
            label="Website URL (Optional)"
            placeholder="https://www.samsung.com"
            error={errors.websiteUrl?.message}
            {...register("websiteUrl")}
          />
          <Input
            label="Description (Optional)"
            placeholder="Official brand store"
            error={errors.description?.message}
            {...register("description")}
          />
          <Button
            type="submit"
            fullWidth
            disabled={createBrand.isPending}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {createBrand.isPending ? "Saving..." : "Add Brand"}
          </Button>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-8">
        {isError && (
          <Alert variant="error">
            {getApiErrorMessage(error, "Failed to load brands.")}
          </Alert>
        )}

        {isLoading ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            Loading brands...
          </Card>
        ) : brands.length === 0 ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            No brands registered yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {brands.map((brand) => (
              <Card
                key={brand.id}
                className="flex flex-col justify-between p-4"
              >
                <div className="flex items-start gap-3">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="h-12 w-12 rounded-lg border border-zinc-200 object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                        {brand.name}
                      </h4>
                      <Badge variant={brand.isActive ? "success" : "neutral"}>
                        {brand.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-500">/{brand.slug}</p>
                    {brand.websiteUrl && (
                      <p className="truncate text-xs text-blue-600">
                        {brand.websiteUrl}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex justify-end border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(brand.id)}
                    disabled={deleteBrand.isPending}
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
