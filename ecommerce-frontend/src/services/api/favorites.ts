import apiClient from "@/services/api/client";
import type { Product } from "@/services/api/products";

export interface FavoritesResponse {
  status: string;
  results?: number;
  data: {
    favorites: Product[];
  };
}

export interface ToggleFavoriteResponse {
  status: string;
  message: string;
  data: {
    productId: string;
    isFavorite: boolean;
    favoritesCount: number;
  };
}

export const getMyFavorites = async (): Promise<FavoritesResponse> => {
  const response = await apiClient.get("/users/me/favorites");
  return response.data;
};

export const toggleMyFavorite = async (
  productId: string,
): Promise<ToggleFavoriteResponse> => {
  const response = await apiClient.patch(`/users/me/favorites/${productId}`);
  return response.data;
};

