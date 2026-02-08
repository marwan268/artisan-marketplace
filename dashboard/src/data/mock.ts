import type { Artisan, Produit, Categorie, Commande } from "@/types";

export const mockArtisan: Artisan = {
  id: "art-1",
  nom: "Dupont",
  prenom: "Marie",
  email: "marie.dupont@email.fr",
  role: "ARTISAN",
  biographie: "Artisan maroquinier passionné depuis 15 ans.",
  specialite: "Maroquinerie",
  noteMoyenne: 4.8,
  statut: "VALIDE",
  photoProfil: "",
};

export const mockCategories: Categorie[] = [
  { id: "cat-1", nom: "Maroquinerie", description: "Sacs, portefeuilles, ceintures" },
  { id: "cat-2", nom: "Poterie", description: "Objets en céramique" },
  { id: "cat-3", nom: "Textile", description: "Vêtements et accessoires" },
  { id: "cat-4", nom: "Bois", description: "Objets en bois sculpté" },
];

export const mockProduits: Produit[] = [
  {
    id: "prod-1",
    nom: "Portefeuille compact",
    description:
      "Portefeuille en cuir végétal tanné, plusieurs compartiments pour cartes et billets.",
    prix: 75,
    stock: 12,
    delaiDeFabrication: 3,
    photos: [],
    categorieId: "cat-1",
    artisanId: "art-1",
  },
  {
    id: "prod-2",
    nom: "Sac bandoulière en cuir",
    description: "Sac bandoulière en cuir véritable, fabrication artisanale.",
    prix: 185,
    stock: 5,
    delaiDeFabrication: 7,
    photos: [],
    categorieId: "cat-1",
    artisanId: "art-1",
  },
  {
    id: "prod-3",
    nom: "Ceinture artisanale",
    description: "Ceinture en cuir pleine fleur, boucle métallique.",
    prix: 65,
    stock: 0,
    delaiDeFabrication: 2,
    photos: [],
    categorieId: "cat-1",
    artisanId: "art-1",
  },
  {
    id: "prod-4",
    nom: "Carnet de notes",
    description: "Carnet relié à la main avec couverture en cuir.",
    prix: 28,
    stock: 20,
    delaiDeFabrication: 1,
    photos: [],
    categorieId: "cat-1",
    artisanId: "art-1",
  },
];

export const mockCommandes: Commande[] = [
  {
    id: "CMD-001",
    date: "2024-01-15",
    statut: "EN_PRODUCTION",
    client: { nom: "Martin", prenom: "Jean", email: "jean.martin@email.fr" },
    articles: [
      {
        produit: mockProduits[1],
        quantite: 1,
        prixUnitaire: 185,
      },
    ],
    montantTotal: 185,
  },
  {
    id: "CMD-002",
    date: "2024-01-14",
    statut: "LIVREE",
    client: { nom: "Bernard", prenom: " Sophie", email: "sophie.bernard@email.fr" },
    articles: [
      {
        produit: mockProduits[0],
        quantite: 2,
        prixUnitaire: 75,
      },
    ],
    montantTotal: 150,
  },
  {
    id: "CMD-003",
    date: "2024-01-13",
    statut: "EN_ATTENTE",
    client: { nom: "Petit", prenom: "Luc", email: "luc.petit@email.fr" },
    articles: [
      {
        produit: mockProduits[0],
        quantite: 1,
        prixUnitaire: 75,
      },
      {
        produit: mockProduits[3],
        quantite: 2,
        prixUnitaire: 28,
      },
    ],
    montantTotal: 131,
  },
  {
    id: "CMD-004",
    date: "2024-01-12",
    statut: "ACCEPTEE",
    client: { nom: "Dupuis", prenom: "Anne", email: "anne.dupuis@email.fr" },
    articles: [
      {
        produit: mockProduits[1],
        quantite: 1,
        prixUnitaire: 185,
      },
    ],
    montantTotal: 185,
  },
];
