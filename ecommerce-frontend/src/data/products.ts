export interface ProductDetails {
  dimensions: string
  material: string
  origin: string
  artisan: string
  story: string
  additionalImages: string[]
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  image: string
  category: string
  details: ProductDetails
}

export const products: Product[] = [
  {
    id: 1,
    name: "Lanterne en Laiton",
    description: "Lanterne artisanale en laiton ciselé à la main, créant des jeux de lumière magiques.",
    price: 450,
    image: "https://images.unsplash.com/photo-1703390027821-cb950f1e1164?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    category: "Métal",
    details: {
      dimensions: "30x30x45 cm",
      material: "Laiton ciselé à la main",
      origin: "Fès, Maroc",
      artisan: "Mohamed El Fassi",
      story: "Cette lanterne est créée par des maîtres artisans de Fès qui perpétuent une tradition de ciselage du laiton datant du XIVe siècle. Chaque motif est gravé à la main à l'aide de burins spéciaux.",
      additionalImages: [
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
      ]
    }
  },
  {
    id: 2,
    name: "Tapis Berbère",
    description: "Tapis tissé à la main en laine naturelle, aux motifs traditionnels et couleurs végétales.",
    price: 2800,
    image: "https://plus.unsplash.com/premium_photo-1725456680302-126a587974c6?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    category: "Textile",
    details: {
      dimensions: "200x300 cm",
      material: "Laine naturelle, teintures végétales",
      origin: "Atlas, Maroc",
      artisan: "Fatima Berrada",
      story: "Tissé par les femmes berbères de l'Atlas, ce tapis représente des motifs symboliques transmis de mère en fille. Les couleurs sont obtenues à partir de plantes locales comme le safran, la menthe et l'indigo.",
      additionalImages: [
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
      ]
    }
  },
  {
    id: 3,
    name: "Vases en Poterie",
    description: "Collection de vases en terre cuite peints à la main avec des motifs traditionnels marocains.",
    price: 320,
    image: "https://plus.unsplash.com/premium_photo-1670333182792-56530135d5c6?q=80&w=415&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    category: "Céramique",
    details: {
      dimensions: "25x25x40 cm",
      material: "Terre cuite, émaux naturels",
      origin: "Safi, Maroc",
      artisan: "Ahmed Chraibi",
      story: "Ces vases sont fabriqués à Safi, capitale marocaine de la poterie. La technique de cuisson traditionnelle donne aux émaux leur brillance caractéristique. Chaque motif raconte une histoire différente.",
      additionalImages: [
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "https://images.unsplash.com/photo-1560363199-a1264d4ea5fc?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
      ]
    }
  },
  {
  id: 4,
  name: "Plateau en Cuivre",
  description: "Plateau en cuivre martelé à la main, parfait pour servir le thé à la menthe.",
  price: 280,
  image: "https://intervalledeco.ma/wp-content/uploads/2025/01/plateau-rond-marocain-artisanal-en-cuivre.jpg",
  category: "Métal",
  details: {
    dimensions: "40x40 cm",
    material: "Cuivre martelé",
    origin: "Marrakech, Maroc",
    artisan: "Hassan El Amrani",
    story: "Tradition familiale de travail du cuivre depuis trois générations.",
    additionalImages: [
      "https://intervalledeco.ma/wp-content/uploads/2025/01/plateau-rond-marocain-artisanal-en-cuivre-012.jpg"
    ]
  }
}
];

export const sellers = Array.from(
  new Map(
    products.map(product => [
      product.details.artisan, 
      { 
        name: product.details.artisan, 
        avatar: product.details.artisan.split(' ').map(n => n[0]).join(''),
        products: products.filter(p => p.details.artisan === product.details.artisan).length 
      }
    ])
  ).values()
);

export const categories = ["All", "Métal", "Textile", "Céramique", "Bois", "Cuir"];

