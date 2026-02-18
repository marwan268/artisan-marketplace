import { Link, useSearchParams } from "react-router-dom";

import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { cn } from "@/lib/utils";

function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || undefined;

  const { data: categoriesResponse } = useGetCategories();
  const categories = categoriesResponse?.data?.categories ?? [];

  const { data: productsResponse, isPending } = useGetProducts({
    page: 1,
    limit: 24,
    sort: "-createdAt",
    ...(category ? { category } : {}),
  });

  const products = productsResponse?.data?.products ?? [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          Products
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse artisan products and filter by category.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          to="/products"
          className={cn(
            "rounded-full border px-3 py-1.5 text-sm transition",
            !category
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-foreground hover:bg-accent",
          )}
        >
          All
        </Link>
        {categories.map((item) => (
          <Link
            key={item._id}
            to={`/products?category=${item._id}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition",
              category === item._id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:bg-accent",
            )}
          >
            {item.name}
          </Link>
        ))}
      </div>

      {isPending && <p className="text-sm text-muted-foreground">Loading products...</p>}

      {!isPending && products.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No products found for this category.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product._id}
            to={`/products/${product._id}`}
            className="overflow-hidden rounded-xl border border-border bg-card transition hover:shadow-md"
          >
            <div className="aspect-square bg-muted">
              {product.images?.[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-semibold text-foreground [font-family:var(--font-display)]">
                {product.name}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">${product.price}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default Products;
