export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  quantity: number;
  images: string[];
  categories: string[]; // Category IDs
  brand?: string;
  weight?: number;
  dimensions?: {
    length: number;
    height: number;
    width: number;
  };
  tags?: string[];
  isActive?: boolean;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
  images?: string[];
  categories?: string[];
  brand?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    height?: number;
    width?: number;
  };
  tags?: string[];
  isActive?: boolean;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  fields?: string;
  search?: string;
  sellerSearch?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  seller?: string | { $in: any[] };
  [key: string]: any;
}
