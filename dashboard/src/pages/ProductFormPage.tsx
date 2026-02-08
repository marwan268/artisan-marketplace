import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/products/ProductForm";
import { Button } from "@/components/ui/button";
import { mockCategories } from "@/data/mock";
import { useProducts } from "@/context/ProductsContext";
import { useArtisan } from "@/context/ArtisanContext";
import type { ProductFormData } from "@/components/products/ProductForm";

export function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { artisan } = useArtisan();
  const { addProduct, updateProduct, getProduct } = useProducts();

  const isEdit = id && id !== "nouveau";
  const product = isEdit ? getProduct(id) : null;

  const handleSubmit = (data: ProductFormData) => {
    if (isEdit && product) {
      updateProduct(product.id, {
        nom: data.nom,
        description: data.description,
        categorieId: data.categorieId,
        prix: data.prix,
        stock: data.stock,
        delaiDeFabrication: data.delaiDeFabrication,
        photos: data.photos,
      });
    } else {
      addProduct({
        ...data,
        artisanId: artisan.id,
      });
    }
    navigate("/produits");
  };

  const handleCancel = () => navigate("/produits");

  if (isEdit && !product) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/produits">
            <ArrowLeft className="size-4" />
            Retour
          </Link>
        </Button>
        <p className="text-muted-foreground">Produit introuvable.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/produits">
          <ArrowLeft className="size-4" />
          Retour
        </Link>
      </Button>

      <header>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          {isEdit ? "Modifier le Produit" : "Ajouter un produit"}
        </h1>
        {product && (
          <p className="text-muted-foreground mt-1">{product.nom}</p>
        )}
      </header>

      <ProductForm
        categories={mockCategories}
        initialData={product ?? undefined}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        submitLabel={
          isEdit ? "Enregistrer les modifications" : "Créer le produit"
        }
      />
    </div>
  );
}
