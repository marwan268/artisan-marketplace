import apiClient from "@/services/api/client";

export interface Category {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  slug?: string;
  isActive?: boolean;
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
  message?: string;
  data: {
    category: Category;
  };
}

export interface CategoryDeleteResponse {
  status: string;
  message: string;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export const getCategories = async (): Promise<CategoriesResponse> => {
  const response = await apiClient.get("/api/categories");
  return response.data;
};

export const createCategory = async (
  payload: CreateCategoryPayload,
): Promise<CategoryResponse> => {
  const response = await apiClient.post("/api/categories", payload);
  return response.data;
};

export const updateCategory = async (
  categoryId: string,
  payload: UpdateCategoryPayload,
): Promise<CategoryResponse> => {
  const response = await apiClient.patch(`/api/categories/${categoryId}`, payload);
  return response.data;
};

export const deleteCategory = async (
  categoryId: string,
): Promise<CategoryDeleteResponse> => {
  const response = await apiClient.delete(`/api/categories/${categoryId}`);
  return response.data;
};
