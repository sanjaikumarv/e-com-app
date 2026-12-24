"use client";

import { useState } from "react";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import {
  useAllCategories,
  useCreateCategory,
  useDeleteCategory,
} from "./api";

export function CategoriesManagement() {
  const { data: categories = [], isLoading, isError, error } = useAllCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !slug.trim()) {
      setFormError("Category name and slug are required.");
      return;
    }
    try {
      await createCategory.mutateAsync({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || undefined,
      });
      setName("");
      setSlug("");
      setDescription("");
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create category.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    await deleteCategory.mutateAsync(id);
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h3 className="mb-3 text-base font-semibold text-gray-900">
          Add Category
        </h3>
        {formError && <Alert variant="error">{formError}</Alert>}
        <form
          onSubmit={handleCreate}
          className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-4"
        >
          <Input
            placeholder="Category name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
          />
          <Input
            placeholder="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
          <Input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button
            type="submit"
            disabled={createCategory.isPending}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {createCategory.isPending ? "Adding..." : "Add Category"}
          </Button>
        </form>
      </Card>

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : "Failed to load categories."}
        </Alert>
      )}

      {isLoading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading categories...
        </Card>
      ) : categories.length === 0 ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          No categories found.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Card key={cat.id} className="flex flex-col justify-between p-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">{cat.name}</h4>
                  <Badge variant={cat.isActive ? "success" : "neutral"}>
                    {cat.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">/{cat.slug}</p>
                {cat.description && (
                  <p className="text-sm text-gray-600">{cat.description}</p>
                )}
              </div>
              <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(cat.id)}
                  disabled={deleteCategory.isPending}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
