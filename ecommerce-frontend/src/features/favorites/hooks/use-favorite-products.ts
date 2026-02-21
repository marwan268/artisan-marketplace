import { useMemo } from "react";

import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useGetMyFavorites } from "@/features/favorites/api/use-get-my-favorites";
import { useToggleMyFavorite } from "@/features/favorites/api/use-toggle-my-favorite";

export type ToggleFavoriteResult =
  | { status: "added"; isFavorite: true }
  | { status: "removed"; isFavorite: false }
  | { status: "unauthenticated" }
  | { status: "error" };

export const useFavoriteProducts = () => {
  const { data: currentUserResponse } = useGetCurrentUser();
  const isAuthenticated = Boolean(currentUserResponse?.data?.user?._id);

  const { data: favoritesResponse } = useGetMyFavorites(isAuthenticated);
  const toggleMutation = useToggleMyFavorite();

  const favoriteIds = useMemo(() => {
    if (!isAuthenticated) return [];
    return (favoritesResponse?.data?.favorites ?? []).map(
      (product) => product._id ?? product.id ?? "",
    );
  }, [favoritesResponse?.data?.favorites, isAuthenticated]);

  const toggleFavoriteById = async (
    productId: string,
  ): Promise<ToggleFavoriteResult> => {
    if (!productId) return { status: "error" };

    if (!isAuthenticated) {
      return { status: "unauthenticated" };
    }

    const result = await toggleMutation.mutateAsync(productId);
    const isFavorite = result.data?.isFavorite;
    if (isFavorite === true) return { status: "added", isFavorite: true };
    if (isFavorite === false) return { status: "removed", isFavorite: false };
    return { status: "error" };
  };

  return {
    favoriteIds,
    isAuthenticated,
    isTogglingFavorite: toggleMutation.isPending,
    toggleFavoriteById,
  };
};

