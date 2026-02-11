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
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=958&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=870&auto=format&fit=crop"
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
        "https://images.unsplash.com/photo-1578632749014-ca77efd052eb?q=80&w=870&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1542779635-5311d8d53d2b?q=80&w=774&auto=format&fit=crop"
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
        "https://images.unsplash.com/photo-1578506751250-7e61a6c94c8d?q=80&w=870&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=774&auto=format&fit=crop"
      ]
    }
  }
];