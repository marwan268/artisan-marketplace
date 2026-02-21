import { useMemo, useState } from "react";

import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useGetMyFavorites } from "@/features/favorites/api/use-get-my-favorites";
import { useToggleMyFavorite } from "@/features/favorites/api/use-toggle-my-favorite";
import { FAVORITES_KEY } from "@/features/products/utils/products-filters";

export const useFavoriteProducts = () => {
  const { data: currentUserResponse } = useGetCurrentUser();
  const isAuthenticated = Boolean(currentUserResponse?.data?.user?._id);

  const [guestFavoriteIds, setGuestFavoriteIds] = useState<string[]>(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  });

  const { data: favoritesResponse } = useGetMyFavorites(isAuthenticated);
  const toggleMutation = useToggleMyFavorite();

  const favoriteIds = useMemo(() => {
    if (!isAuthenticated) return guestFavoriteIds;
    return (favoritesResponse?.data?.favorites ?? []).map(
      (product) => product._id ?? product.id ?? "",
    );
  }, [favoritesResponse?.data?.favorites, guestFavoriteIds, isAuthenticated]);

  const toggleFavoriteById = async (productId: string): Promise<boolean | null> => {
    if (!productId) return null;

    if (!isAuthenticated) {
      const isAlreadyFavorite = favoriteIds.includes(productId);
      const next = isAlreadyFavorite
        ? guestFavoriteIds.filter((id) => id !== productId)
        : [...guestFavoriteIds, productId];
      setGuestFavoriteIds(next);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return !isAlreadyFavorite;
    }

    const result = await toggleMutation.mutateAsync(productId);
    return result.data?.isFavorite ?? null;
  };

  return {
    favoriteIds,
    isAuthenticated,
    isTogglingFavorite: toggleMutation.isPending,
    toggleFavoriteById,
  };
};

