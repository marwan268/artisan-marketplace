import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import type { Produit, Categorie } from "@/types";

export interface ProductFormData {
  nom: string;
  description: string;
  categorieId: string;
  prix: number;
  stock: number;
  delaiDeFabrication: number;
  photos: string[];
}

interface ProductFormProps {
  categories: Categorie[];
  initialData?: Partial<Produit>;
  onSubmit: (data: ProductFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
}

const MAX_PHOTOS = 6;

export function ProductForm({
  categories,
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Enregistrer",
}: ProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    nom: initialData?.nom ?? "",
    description: initialData?.description ?? "",
    categorieId: initialData?.categorieId ?? "",
    prix: initialData?.prix ?? 0,
    stock: initialData?.stock ?? 0,
    delaiDeFabrication: initialData?.delaiDeFabrication ?? 0,
    photos: initialData?.photos ?? [],
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});

  const handleChange = (
    field: keyof ProductFormData,
    value: string | number | string[]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - formData.photos.length;
    const toAdd = files.slice(0, remaining);

    Promise.all(
      toAdd.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      setFormData((prev) => ({
        ...prev,
        photos: [...prev.photos, ...results].slice(0, MAX_PHOTOS),
      }));
    });
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (!formData.description.trim()) newErrors.description = "La description est requise";
    if (!formData.categorieId) newErrors.categorieId = "La catégorie est requise";
    if (formData.prix <= 0) newErrors.prix = "Le prix doit être supérieur à 0";
    if (formData.stock < 0) newErrors.stock = "Le stock ne peut pas être négatif";
    if (formData.delaiDeFabrication < 0)
      newErrors.delaiDeFabrication = "Le délai ne peut pas être négatif";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="space-y-4 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Informations générales</h3>
        <div className="grid gap-4 sm:grid-cols-1">
          <div className="space-y-2">
            <Label htmlFor="nom">
              Nom du produit <span className="text-destructive">*</span>
            </Label>
            <Input
              id="nom"
              value={formData.nom}
              onChange={(e) => handleChange("nom", e.target.value)}
              placeholder="Ex: Portefeuille compact"
              aria-required
              aria-invalid={!!errors.nom}
            />
            {errors.nom && (
              <p className="text-sm text-destructive" role="alert">
                {errors.nom}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Décrivez votre produit..."
              rows={4}
              aria-required
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="text-sm text-destructive" role="alert">
                {errors.description}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="categorie">
              Catégorie <span className="text-destructive">*</span>
            </Label>
            <Select
              id="categorie"
              value={formData.categorieId}
              onChange={(e) => handleChange("categorieId", e.target.value)}
              aria-required
              aria-invalid={!!errors.categorieId}
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </Select>
            {errors.categorieId && (
              <p className="text-sm text-destructive" role="alert">
                {errors.categorieId}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Prix et inventaire</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="prix">
              Prix (MAD) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="prix"
              type="number"
              min={0}
              step={0.01}
              value={formData.prix || ""}
              onChange={(e) =>
                handleChange("prix", parseFloat(e.target.value) || 0)
              }
              placeholder="0"
              aria-required
              aria-invalid={!!errors.prix}
            />
            {errors.prix && (
              <p className="text-sm text-destructive" role="alert">
                {errors.prix}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">
              Quantité en stock <span className="text-destructive">*</span>
            </Label>
            <Input
              id="stock"
              type="number"
              min={0}
              value={formData.stock}
              onChange={(e) =>
                handleChange("stock", parseInt(e.target.value, 10) || 0)
              }
              placeholder="0"
              aria-required
              aria-invalid={!!errors.stock}
            />
            {errors.stock && (
              <p className="text-sm text-destructive" role="alert">
                {errors.stock}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="delai">
              Délai de fabrication (jours) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="delai"
              type="number"
              min={0}
              value={formData.delaiDeFabrication}
              onChange={(e) =>
                handleChange(
                  "delaiDeFabrication",
                  parseInt(e.target.value, 10) || 0
                )
              }
              placeholder="0"
              aria-required
              aria-invalid={!!errors.delaiDeFabrication}
            />
            {errors.delaiDeFabrication && (
              <p className="text-sm text-destructive" role="alert">
                {errors.delaiDeFabrication}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Photos du produit</h3>
        <p className="text-sm text-muted-foreground">
          Ajoutez jusqu&apos;à {MAX_PHOTOS} photos de votre produit. La première
          sera utilisée comme image principale.
        </p>
        <div className="flex flex-wrap gap-4">
          {formData.photos.map((photo, index) => (
            <div
              key={index}
              className="relative aspect-square size-24 overflow-hidden rounded-lg border bg-muted"
            >
              <img
                src={photo}
                alt={`Photo ${index + 1}`}
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-1 right-1 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90"
                aria-label={`Supprimer la photo ${index + 1}`}
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
          {formData.photos.length < MAX_PHOTOS && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-6" />
              <span className="text-xs">Ajouter</span>
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
