import ProductCard from "@/features/products/components/ProductCard";
import type { Product } from "@/services/api/products";

interface ProductsGridProps {
  products: Product[];
  favoriteIds: string[];
  translateDynamic: (value: string) => string;
  onToggleFavorite: (productId: string) => void | Promise<void>;
  onAddToCart: (product: Product) => void;
}

function ProductsGrid({
  products,
  favoriteIds,
  translateDynamic,
  onToggleFavorite,
  onAddToCart,
}: ProductsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => {
        const productId = product._id ?? product.id ?? `product-${index}`;
        return (
          <ProductCard
            key={productId}
            product={product}
            translatedName={translateDynamic(product.name)}
            translatedDescription={translateDynamic(product.description)}
            isFavorite={favoriteIds.includes(productId)}
            onToggleFavorite={onToggleFavorite}
            onAddToCart={onAddToCart}
          />
        );
      })}
    </div>
  );
}

export default ProductsGrid;
