import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useArtisan } from "@/context/ArtisanContext";

export function Profile() {
  const navigate = useNavigate();
  const { artisan, updateArtisan } = useArtisan();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    prenom: artisan.prenom,
    nom: artisan.nom,
    email: artisan.email,
    localisation: artisan.localisation ?? "",
    biographie: artisan.biographie,
    specialite: artisan.specialite,
    photoProfil: artisan.photoProfil ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setFormData((prev) => ({ ...prev, photoProfil: result }));
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const removePhoto = () => setFormData((prev) => ({ ...prev, photoProfil: "" }));

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.prenom.trim()) newErrors.prenom = "Le prénom est requis";
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (!formData.email.trim()) newErrors.email = "L'email est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    updateArtisan({
      prenom: formData.prenom,
      nom: formData.nom,
      email: formData.email,
      localisation: formData.localisation || undefined,
      biographie: formData.biographie,
      specialite: formData.specialite,
      photoProfil: formData.photoProfil || undefined,
    });
    navigate("/");
  };

  const initials = `${formData.prenom[0] || ""}${formData.nom[0] || ""}`.toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/">
          <ArrowLeft className="size-4" />
          Retour
        </Link>
      </Button>

      <header>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Mon profil
        </h1>
        <p className="text-muted-foreground mt-1">
          Modifiez vos informations personnelles
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Photo de profil</h3>
          <div className="flex items-center gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary text-2xl font-semibold">
              {formData.photoProfil ? (
                <img
                  src={formData.photoProfil}
                  alt="Photo de profil"
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm hover:bg-accent"
              >
                <Plus className="size-4" />
                {formData.photoProfil ? "Changer" : "Ajouter"}
              </button>
              {formData.photoProfil && (
                <button
                  type="button"
                  onClick={removePhoto}
                  className="flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                >
                  <X className="size-4" />
                  Supprimer
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Informations personnelles</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prenom">Prénom *</Label>
              <Input
                id="prenom"
                value={formData.prenom}
                onChange={(e) => handleChange("prenom", e.target.value)}
                aria-invalid={!!errors.prenom}
              />
              {errors.prenom && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.prenom}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="nom">Nom *</Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => handleChange("nom", e.target.value)}
                aria-invalid={!!errors.nom}
              />
              {errors.nom && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.nom}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-sm text-destructive" role="alert">
                {errors.email}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="localisation">Localisation</Label>
            <Input
              id="localisation"
              value={formData.localisation}
              onChange={(e) => handleChange("localisation", e.target.value)}
              placeholder="Ville, pays"
            />
          </div>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Informations artisan</h3>
          <div className="space-y-2">
            <Label htmlFor="specialite">Spécialité</Label>
            <Input
              id="specialite"
              value={formData.specialite}
              onChange={(e) => handleChange("specialite", e.target.value)}
              placeholder="Ex: Maroquinerie"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="biographie">Biographie</Label>
            <Textarea
              id="biographie"
              value={formData.biographie}
              onChange={(e) => handleChange("biographie", e.target.value)}
              rows={4}
              placeholder="Présentez-vous et votre savoir-faire..."
            />
          </div>
        </section>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link to="/">Annuler</Link>
          </Button>
          <Button type="submit">Enregistrer les modifications</Button>
        </div>
      </form>
    </div>
  );
}
