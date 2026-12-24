"use client";

import { useState } from "react";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import { useAllBrands, useCreateBrand, useDeleteBrand } from "./api";

export function BrandsManagement() {
  const { data: brands = [], isLoading, isError, error } = useAllBrands();
  const createBrand = useCreateBrand();
  const deleteBrand = useDeleteBrand();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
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
      setFormError("Brand name and slug are required.");
      return;
    }
    try {
      await createBrand.mutateAsync({
        name: name.trim(),
        slug: slug.trim(),
        websiteUrl: websiteUrl.trim() || undefined,
      });
      setName("");
      setSlug("");
      setWebsiteUrl("");
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create brand.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this brand?")) return;
    await deleteBrand.mutateAsync(id);
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h3 className="mb-3 text-base font-semibold text-gray-900">
          Add Brand
        </h3>
        {formError && <Alert variant="error">{formError}</Alert>}
        <form
          onSubmit={handleCreate}
          className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-4"
        >
          <Input
            placeholder="Brand name"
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
            placeholder="Website URL (optional)"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
          />
          <Button
            type="submit"
            disabled={createBrand.isPending}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {createBrand.isPending ? "Adding..." : "Add Brand"}
          </Button>
        </form>
      </Card>

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : "Failed to load brands."}
        </Alert>
      )}

      {isLoading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading brands...
        </Card>
      ) : brands.length === 0 ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          No brands found.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <Card key={brand.id} className="flex flex-col justify-between p-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">{brand.name}</h4>
                  <Badge variant={brand.isActive ? "success" : "neutral"}>
                    {brand.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">/{brand.slug}</p>
                {brand.websiteUrl && (
                  <p className="truncate text-xs text-blue-600">
                    {brand.websiteUrl}
                  </p>
                )}
              </div>
              <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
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
  );
}
