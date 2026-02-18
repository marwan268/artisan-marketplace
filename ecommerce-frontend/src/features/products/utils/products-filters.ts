import type { Category } from "@/services/api/categories";

export const ITEMS_PER_PAGE = 10;
export const FAVORITES_KEY = "favorite_product_ids";
export const CART_KEY = "cart_items";

export const getPageWindow = (current: number, total: number): number[] => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  if (current <= 4) return [1, 2, 3, 4, 5, total];
  if (current >= total - 3) return [1, total - 4, total - 3, total - 2, total - 1, total];

  return [1, current - 1, current, current + 1, total];
};

export const parseCategoriesParam = (searchParams: URLSearchParams): string[] => {
  const raw =
    searchParams.get("categories") ||
    (searchParams.get("category") &&
    searchParams.get("category") !== "undefined" &&
    searchParams.get("category") !== "null"
      ? searchParams.get("category")
      : "");

  if (!raw) return [];

  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item !== "undefined" && item !== "null");
};

export const getCategoryId = (category: Category): string =>
  category.id ?? category._id ?? "";
