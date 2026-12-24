"use client";

import { useMemo } from "react";
import type { Category } from "@/src/types";

interface CategoryCascaderProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  error?: string;
}

export function CategoryCascader({
  categories,
  selectedCategoryId,
  onSelectCategory,
  error,
}: CategoryCascaderProps) {
  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) {
      map.set(c.id, c);
    }
    return map;
  }, [categories]);

  const rootCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories],
  );

  const selectedCategory = selectedCategoryId
    ? categoryById.get(selectedCategoryId)
    : undefined;

  const activeRootId = selectedCategory?.parentId
    ? selectedCategory.parentId
    : selectedCategory?.id ?? "";

  const subCategories = useMemo(
    () =>
      activeRootId
        ? categories.filter((c) => c.parentId === activeRootId)
        : [],
    [categories, activeRootId],
  );

  const breadcrumb = useMemo(() => {
    if (!selectedCategory) return [];
    const trail: Category[] = [];
    let curr: Category | undefined = selectedCategory;
    while (curr) {
      trail.unshift(curr);
      curr = curr.parentId ? categoryById.get(curr.parentId) : undefined;
    }
    return trail;
  }, [selectedCategory, categoryById]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Select Product Category *
        </label>
        {breadcrumb.length > 0 && (
          <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            {breadcrumb.map((item, idx) => (
              <span key={item.id} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-blue-400">/</span>}
                <span>{item.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-1 overflow-hidden rounded-xl border bg-white md:grid-cols-2 dark:bg-zinc-950 ${
          error
            ? "border-red-500"
            : "border-zinc-200 dark:border-zinc-800"
        }`}
      >
        <div className="border-b border-zinc-200 md:border-r md:border-b-0 dark:border-zinc-800">
          <div className="border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            1. Primary Category
          </div>
          <div className="max-h-52 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-900">
            {rootCategories.length === 0 ? (
              <p className="p-3 text-xs text-zinc-500">
                No categories available. Create one in the Categories tab.
              </p>
            ) : (
              rootCategories.map((cat) => {
                const isSelected = activeRootId === cat.id;
                const childCount = categories.filter(
                  (c) => c.parentId === cat.id,
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                        : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <span>{cat.name}</span>
                    {childCount > 0 && (
                      <span className="text-xs text-zinc-400">
                        {childCount} ›
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            2. Sub-Category
          </div>
          <div className="max-h-52 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-900">
            {!activeRootId ? (
              <p className="p-3 text-xs text-zinc-400">
                Select a primary category on the left.
              </p>
            ) : subCategories.length === 0 ? (
              <p className="p-3 text-xs text-zinc-500">
                No sub-categories under this category. You can list directly in{" "}
                <span className="font-medium">
                  {categoryById.get(activeRootId)?.name}
                </span>
                .
              </p>
            ) : (
              subCategories.map((sub) => {
                const isSelected = selectedCategoryId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectCategory(sub.id)}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                        : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <span>{sub.name}</span>
                    {isSelected && (
                      <span className="text-xs font-semibold text-blue-600">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
