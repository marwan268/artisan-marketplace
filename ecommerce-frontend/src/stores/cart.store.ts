import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Product } from "@/services/api/products";

export interface CartItem {
  productId: string;
  sellerId: string;
  name: string;
  price: number;
  image: string;
  artisanName: string;
  maxStock: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addProduct: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const clampQuantity = (value: number, maxStock: number): number => {
  if (!Number.isFinite(value)) return 1;
  const safeValue = Math.max(1, Math.floor(value));
  if (maxStock > 0) {
    return Math.min(maxStock, safeValue);
  }
  return safeValue;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addProduct: (product, quantity = 1) => {
        const productId = product._id ?? product.id;
        if (!productId) return;

        const maxStock = Math.max(0, product.quantity ?? 0);
        if (maxStock === 0) return;

        const safeQuantity = clampQuantity(quantity, maxStock);
        const artisanName =
          `${product.seller?.firstName ?? ""} ${product.seller?.lastName ?? ""}`.trim() ||
          "Artisan";
        const sellerId = product.seller?._id ?? "";

        set((state) => {
          const existing = state.items.find(
            (item) => item.productId === productId,
          );
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.productId === productId
                  ? {
                      ...item,
                      price: product.price,
                      image: product.images?.[0] ?? "",
                      artisanName,
                      sellerId,
                      maxStock,
                      quantity: clampQuantity(
                        item.quantity + safeQuantity,
                        maxStock,
                      ),
                    }
                  : item,
              ),
            };
          }

          const nextItem: CartItem = {
            productId,
            sellerId,
            name: product.name,
            price: product.price,
            image: product.images?.[0] ?? "",
            artisanName,
            maxStock,
            quantity: safeQuantity,
          };

          return { items: [...state.items, nextItem] };
        });
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId) return item;
            return {
              ...item,
              quantity: clampQuantity(quantity, item.maxStock),
            };
          }),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "cart_items",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const selectCartCount = (state: CartState): number =>
  state.items.reduce((total, item) => total + item.quantity, 0);

export const selectCartSubtotal = (state: CartState): number =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0);
