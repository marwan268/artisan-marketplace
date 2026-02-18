import { Link, useParams } from "react-router-dom";

import { useGetProduct } from "@/features/products/api/use-get-product";

function ProductDetails() {
  const { id = "" } = useParams();
  const { data: productResponse, isPending } = useGetProduct(id);
  const product = productResponse?.data?.product;

  if (!id) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">Invalid product id.</p>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">Loading product...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">Product not found.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10">
      <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
        Back to products
      </Link>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border bg-muted">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{product.name}</h1>
          <p className="mt-2 text-xl text-foreground">${product.price}</p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {product.description}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Seller: {product.seller?.firstName} {product.seller?.lastName}
          </p>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
