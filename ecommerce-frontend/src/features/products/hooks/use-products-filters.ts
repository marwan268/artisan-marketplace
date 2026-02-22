/* eslint-disable react-hooks/set-state-in-effect */
import { type FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { parseCategoriesParam } from "@/features/products/utils/products-filters";

export const DEFAULT_PRODUCTS_SORT = "-createdAt";

function useProductsFilters() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const currentPage = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const selectedCategories = parseCategoriesParam(searchParams);
  const selectedSort = searchParams.get("sort") ?? DEFAULT_PRODUCTS_SORT;
  const selectedMinRating = searchParams.get("minRating") ?? "all";
  const appliedSearch = searchParams.get("search") ?? "";

  useEffect(() => {
    setSearchInput(appliedSearch);
    setSearchError(null);
  }, [appliedSearch]);

  useEffect(() => {
    if (selectedCategories.length > 0) {
      setIsCategoriesOpen(true);
    }
  }, [selectedCategories.length]);

  const updateParams = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "" || value === "all") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const onSearchInputChange = (value: string) => {
    setSearchInput(value);
    if (searchError) setSearchError(null);
  };

  const onSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchInput.trim();

    if (!trimmed) {
      setSearchError(null);
      updateParams({ search: null, page: 1 });
      return;
    }

    if (trimmed.length < 3) {
      setSearchError(t("productsPage.searchMinChars"));
      return;
    }

    setSearchError(null);
    updateParams({ search: trimmed, page: 1 });
  };

  const onCategoryChange = (categoryId: string, isChecked: boolean) => {
    const nextCategories = isChecked
      ? [...selectedCategories.filter((id) => id !== categoryId), categoryId]
      : selectedCategories.filter((id) => id !== categoryId);

    updateParams({
      categories: nextCategories.length > 0 ? nextCategories.join(",") : null,
      category: null,
      page: 1,
    });
  };

  const onSortChange = (value: string) => {
    updateParams({ sort: value, page: 1 });
  };

  const onMinRatingChange = (value: string) => {
    updateParams({
      minRating: value === "all" ? null : value,
      page: 1,
    });
  };

  const onPageChange = (page: number) => {
    updateParams({ page });
  };

  const onToggleCategoriesOpen = () => {
    setIsCategoriesOpen((prev) => !prev);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearchError(null);
    setSearchParams(new URLSearchParams());
  };

  return {
    searchParams,
    setSearchParams,
    currentPage,
    selectedCategories,
    selectedSort,
    selectedMinRating,
    appliedSearch,
    searchInput,
    searchError,
    isCategoriesOpen,
    updateParams,
    onSearchInputChange,
    onSearchSubmit,
    onCategoryChange,
    onSortChange,
    onMinRatingChange,
    onPageChange,
    onToggleCategoriesOpen,
    resetFilters,
  };
}

export default useProductsFilters;
