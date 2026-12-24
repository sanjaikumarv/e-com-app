"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import type { Category } from "@/src/types";
import { getApiErrorMessage } from "@/src/utils";
import {
  useAllCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "./api";
import {
  categoryFormSchema,
  type CategoryFormValues,
} from "./schemas/product-schemas";

export function CategoriesManagement() {
  const {
    data: categories = [],
    isLoading,
    isError,
    error,
  } = useAllCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      parentId: "",
      imageUrl: "",
      description: "",
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    watch,
    formState: { errors },
  } = form;

  const selectedParentId = watch("parentId");

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const cat of categories) map.set(cat.id, cat);
    return map;
  }, [categories]);

  const rootCategories = useMemo(
    () =>
      categories.filter((c) => !c.parentId || !categoryById.has(c.parentId)),
    [categories, categoryById],
  );

  const childrenByParentId = useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const cat of categories) {
      if (cat.parentId && categoryById.has(cat.parentId)) {
        const list = map.get(cat.parentId) ?? [];
        list.push(cat);
        map.set(cat.parentId, list);
      }
    }
    return map;
  }, [categories, categoryById]);

  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue("name", val, { shouldValidate: true });
    if (!editingCategory) {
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

  const handleAddSubCategory = (parentId: string) => {
    setEditingCategory(null);
    reset({
      name: "",
      slug: "",
      parentId,
      imageUrl: "",
      description: "",
    });
    setValue("parentId", parentId, { shouldDirty: true, shouldTouch: true });
    setFocus("name");
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setServerError(null);
    reset({
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId ?? "",
      imageUrl: cat.imageUrl ?? "",
      description: cat.description ?? "",
    });
    setFocus("name");
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setServerError(null);
    reset({
      name: "",
      slug: "",
      parentId: "",
      imageUrl: "",
      description: "",
    });
  };

  const onSubmit = async (values: CategoryFormValues) => {
    setServerError(null);
    try {
      const payload = {
        name: values.name.trim(),
        slug: values.slug.trim(),
        parentId: values.parentId || undefined,
        imageUrl: values.imageUrl?.trim() || undefined,
        description: values.description?.trim() || undefined,
      };

      if (editingCategory) {
        await updateCategory.mutateAsync({
          id: editingCategory.id,
          payload,
        });
        setEditingCategory(null);
      } else {
        await createCategory.mutateAsync(payload);
      }
      reset({
        name: "",
        slug: "",
        parentId: "",
        imageUrl: "",
        description: "",
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to save category."));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    await deleteCategory.mutateAsync(id);
  };

  const getCategoryPathLabel = (cat: Category): string => {
    if (!cat.parentId) return cat.name;
    const parent = categoryById.get(cat.parentId);
    return parent ? `${parent.name} › ${cat.name}` : cat.name;
  };

  const selectedParent = selectedParentId
    ? categoryById.get(selectedParentId)
    : undefined;

  const isSaving = createCategory.isPending || updateCategory.isPending;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="h-fit space-y-4 p-5 lg:col-span-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {editingCategory
                ? `Edit "${editingCategory.name}"`
                : "Create Category / Sub-Category"}
            </h3>
            <p className="text-xs text-zinc-500">
              Organize your store catalog into parent departments and
              sub-categories.
            </p>
          </div>
          {editingCategory && (
            <Button size="sm" variant="secondary" onClick={handleCancelEdit}>
              Cancel
            </Button>
          )}
        </div>

        {selectedParent && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
            Parent Category:{" "}
            <span className="font-semibold">
              {getCategoryPathLabel(selectedParent)}
            </span>
          </div>
        )}

        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <Input
            label="Category Name *"
            placeholder="e.g. Mobile Phones"
            error={errors.name?.message}
            {...register("name", { onChange: onNameChange })}
          />
          <Input
            label="URL Slug *"
            placeholder="e.g. mobile-phones"
            error={errors.slug?.message}
            {...register("slug")}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Parent Category
            </label>
            <select
              {...register("parentId")}
              className="block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="">None (Root Department)</option>
              {categories
                .filter((cat) => cat.id !== editingCategory?.id)
                .map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryPathLabel(cat)}
                  </option>
                ))}
            </select>
          </div>
          <Input
            label="Thumbnail Image URL (Optional)"
            placeholder="https://..."
            error={errors.imageUrl?.message}
            {...register("imageUrl")}
          />
          <Input
            label="Description (Optional)"
            placeholder="Brief description of this category"
            error={errors.description?.message}
            {...register("description")}
          />
          <Button
            type="submit"
            fullWidth
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {isSaving
              ? "Saving..."
              : editingCategory
                ? "Update Category"
                : "Save Category"}
          </Button>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-7">
        {isError && (
          <Alert variant="error">
            {getApiErrorMessage(error, "Failed to load categories.")}
          </Alert>
        )}

        {isLoading ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            Loading category hierarchy...
          </Card>
        ) : categories.length === 0 ? (
          <Card className="p-6 text-center text-sm text-zinc-500">
            No categories created yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {rootCategories.map((root) => {
              const subCategories = childrenByParentId.get(root.id) ?? [];
              return (
                <Card key={root.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {root.imageUrl && (
                        <img
                          src={root.imageUrl}
                          alt={root.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {root.name}
                          </h4>
                          <Badge variant={root.isActive ? "success" : "neutral"}>
                            {root.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-xs text-zinc-500">/{root.slug}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleAddSubCategory(root.id)}
                      >
                        + Sub-category
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEditCategory(root)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(root.id)}
                        disabled={deleteCategory.isPending}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>

                  {subCategories.length > 0 && (
                    <div className="mt-3 space-y-2 border-l-2 border-zinc-200 pl-4 dark:border-zinc-800">
                      {subCategories.map((sub) => {
                        const nested = childrenByParentId.get(sub.id) ?? [];
                        return (
                          <div
                            key={sub.id}
                            className="rounded-lg border border-zinc-100 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                  {sub.name}
                                </span>
                                <span className="ml-2 text-xs text-zinc-500">
                                  /{sub.slug}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleAddSubCategory(sub.id)}
                                >
                                  + Child
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleEditCategory(sub)}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => handleDelete(sub.id)}
                                  disabled={deleteCategory.isPending}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                            {nested.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {nested.map((leaf) => (
                                  <Badge key={leaf.id} variant="neutral">
                                    {leaf.name}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
