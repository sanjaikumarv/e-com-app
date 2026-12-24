"use client";

import { useState } from "react";
import { useDebounce } from "@/src/hooks";
import type { Product, ProductStatus } from "@/src/types";
import type { WizardSection } from "../product-listing-wizard";

export type CatalogTab = "products" | "categories" | "brands" | "attributes";

export function useProductsManagementState() {
  const [activeTab, setActiveTab] = useState<CatalogTab>("products");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [page, setPage] = useState(1);

  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardProduct, setWizardProduct] = useState<Product | null>(null);
  const [wizardSection, setWizardSection] = useState<WizardSection>("vital");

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

  const handleBrandChange = (value: string) => {
    setBrandFilter(value);
    setPage(1);
  };

  const openCreateWizard = () => {
    setWizardProduct(null);
    setWizardSection("vital");
    setWizardOpen(true);
  };

  const openEditWizard = (
    product: Product,
    section: WizardSection = "vital",
  ) => {
    setWizardProduct(product);
    setWizardSection(section);
    setWizardOpen(true);
  };

  const closeWizard = () => {
    setWizardOpen(false);
    setWizardProduct(null);
  };

  return {
    activeTab,
    setActiveTab,
    search,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    brandFilter,
    page,
    setPage,
    wizardOpen,
    wizardProduct,
    wizardSection,
    handleSearchChange,
    handleStatusChange,
    handleCategoryChange,
    handleBrandChange,
    openCreateWizard,
    openEditWizard,
    closeWizard,
  };
}
