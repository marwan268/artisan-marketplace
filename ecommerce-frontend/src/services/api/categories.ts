import apiClient from "@/services/api/client";
import type { Product } from "@/services/api/products";

export interface Category {
  id?: string;
  _id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  status: string;
  results?: number;
  data: {
    categories: Category[];
  };
}

export interface CategoryResponse {
  status: string;
  data: {
    category: Category;
  };
}

export interface CategoryProductsResponse {
  status: string;
  data: {
    category: Category;
    products: Product[];
  };
}

export const getCategories = async (): Promise<CategoriesResponse> => {
  const response = await apiClient.get("/categories");
  return response.data;
};

export const getCategory = async (id: string): Promise<CategoryResponse> => {
  const response = await apiClient.get(`/categories/${id}`);
  return response.data;
};

export const getCategoryProducts = async (
  id: string,
): Promise<CategoryProductsResponse> => {
  const response = await apiClient.get(`/categories/${id}/products`);
  return response.data;
};

export const createCategory = async (payload: {
  name: string;
}): Promise<CategoryResponse> => {
  const response = await apiClient.post("/categories", payload);
  return response.data;
};

export const updateCategory = async (
  id: string,
  payload: Partial<{ name: string }>,
): Promise<CategoryResponse> => {
  const response = await apiClient.patch(`/categories/${id}`, payload);
  return response.data;
};

export const deleteCategory = async (
  id: string,
): Promise<{ status: string; message: string }> => {
  const response = await apiClient.delete(`/categories/${id}`);
  return response.data;
};
