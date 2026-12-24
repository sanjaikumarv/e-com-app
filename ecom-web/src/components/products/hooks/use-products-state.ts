"use client";

import { useState } from "react";
import { useDebounce } from "@/src/hooks";
import type { Product, ProductStatus } from "@/src/types";

export function useProductsManagementState() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: ProductStatus | "") => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return {
    search,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    page,
    setPage,
    isModalOpen,
    editingProduct,
    handleSearchChange,
    handleStatusChange,
    handleCategoryChange,
    openCreateModal,
    openEditModal,
    closeModal,
  };
}
