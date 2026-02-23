import apiClient from "@/services/api/client";

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface Seller {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  profileImage?: string;
}

export interface Product {
  id?: string;
  _id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  images: string[];
  categories: Category[];
  seller: Seller;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  tags?: string[];
  isActive: boolean;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  fields?: string;
  search?: string;
  [key: string]: unknown;
}

export type SearchSuggestionType = "products" | "artisans" | "all";

export interface ProductSearchSuggestion {
  id: string;
  name: string;
  image?: string;
  price: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  seller?: {
    id: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  } | null;
}

export interface ArtisanSearchSuggestion {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  profileImage?: string;
  specialty?: string;
  location?: string;
  productCount: number;
}

export interface SearchSuggestionsResponse {
  status: "success" | "failed" | "error";
  data: {
    query: string;
    products: ProductSearchSuggestion[];
    artisans: ArtisanSearchSuggestion[];
  };
}

export interface ProductsResponse {
  status: "success" | "failed" | "error";
  results?: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    products: Product[];
    category?: Category;
  };
}

export interface ProductResponse {
  status: string;
  data: {
    product: Product;
  };
}

export interface MessageResponse {
  status: string;
  message: string;
}

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  quantity: number;
  categories: string[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  tags?: string[];
  isActive?: boolean;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  existingImages?: string[];
}

export const getAllProducts = async (
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get("/products", { params });
  return response.data;
};

export const getProductSearchSuggestions = async (params: {
  q: string;
  type?: SearchSuggestionType;
  limit?: number;
}): Promise<SearchSuggestionsResponse> => {
  const response = await apiClient.get("/products/search/suggestions", { params });
  return response.data;
};

export const getProductById = async (id: string): Promise<ProductResponse> => {
  const response = await apiClient.get(`/products/${id}`);
  return response.data;
};

export const getProductsByCategory = async (
  categoryId: string,
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get(`/products/category/${categoryId}`, {
    params,
  });
  return response.data;
};

export const getSellerProducts = async (
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get("/products/seller/my-products", {
    params,
  });
  return response.data;
};

export const createProduct = async (
  data: CreateProductInput & { images: File[] },
): Promise<ProductResponse> => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (key === "images" && Array.isArray(value)) {
      value.forEach((file) => formData.append("images", file));
      return;
    }

    if ((key === "categories" || key === "tags") && Array.isArray(value)) {
      value.forEach((item) => formData.append(key, String(item)));
      return;
    }

    if (key === "dimensions" && value && typeof value === "object") {
      Object.entries(value).forEach(([dimKey, dimValue]) => {
        formData.append(`dimensions.${dimKey}`, String(dimValue));
      });
      return;
    }

    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  const response = await apiClient.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateProduct = async ({
  id,
  ...data
}: { id: string } & UpdateProductInput & { newImages?: File[] }): Promise<ProductResponse> => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (key === "newImages" && Array.isArray(value)) {
      value.forEach((file) => formData.append("images", file));
      return;
    }

    if (key === "existingImages" && Array.isArray(value)) {
      value.forEach((imageUrl) => formData.append("existingImages", imageUrl));
      return;
    }

    if ((key === "categories" || key === "tags") && Array.isArray(value)) {
      value.forEach((item) => formData.append(key, String(item)));
      return;
    }

    if (key === "dimensions" && value && typeof value === "object") {
      Object.entries(value).forEach(([dimKey, dimValue]) => {
        formData.append(`dimensions.${dimKey}`, String(dimValue));
      });
      return;
    }

    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  const response = await apiClient.patch(`/products/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

export const deleteProduct = async (id: string): Promise<MessageResponse> => {
  const response = await apiClient.delete(`/products/${id}`);
  return response.data;
};

export const adminDeleteProduct = async (
  id: string,
): Promise<MessageResponse> => {
  const response = await apiClient.delete(`/products/admin/${id}`);
  return response.data;
};
