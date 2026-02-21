import apiClient from "@/services/api/client";

export interface Category {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
}

export interface CategoriesResponse {
  status: string;
  data: {
    categories: Category[];
  };
}

/** Fetches all categories (e.g. for product form). Expects backend GET /api/categories */
export const getCategories = async (): Promise<CategoriesResponse> => {
  const response = await apiClient.get("/api/categories");
  return response.data;
};
