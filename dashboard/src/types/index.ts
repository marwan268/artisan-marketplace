export type StatutArtisan = "EN_ATTENTE" | "VALIDE" | "REFUSE";

export type StatutCommande =
  | "EN_ATTENTE"
  | "ACCEPTEE"
  | "EN_PRODUCTION"
  | "LIVREE"
  | "REFUSEE"
  | "ANNULEE";

export interface Utilisateur {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  photoProfil?: string;
  localisation?: string;
}

export interface Artisan extends Utilisateur {
  role: "ARTISAN";
  biographie: string;
  specialite: string;
  noteMoyenne: number;
  statut: StatutArtisan;
}

export interface Produit {
  id: string;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  delaiDeFabrication: number;
  photos: string[];
  categorieId: string;
  artisanId: string;
}

export interface Categorie {
  id: string;
  nom: string;
  description: string;
}

export interface Commande {
  id: string;
  date: string;
  statut: StatutCommande;
  dateLivraison?: string;
  client: {
    nom: string;
    prenom: string;
    email: string;
  };
  articles: Array<{
    produit: Produit;
    quantite: number;
    prixUnitaire: number;
  }>;
  montantTotal: number;
}

export type ProduitFormData = Omit<Produit, "id" | "artisanId">;
