import apiClient from "@/services/api/client";
import axios from "axios";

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
  sellerSearch?: string;
  [key: string]: unknown;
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

const normalizeProduct = (product: Product): Product => {
  const normalizedId = product._id ?? product.id;

  if (!normalizedId) {
    return product;
  }

  return {
    ...product,
    _id: normalizedId,
    id: normalizedId,
  };
};

const normalizeProductsResponse = (response: ProductsResponse): ProductsResponse => {
  return {
    ...response,
    data: {
      ...response.data,
      products: (response.data.products ?? []).map(normalizeProduct),
    },
  };
};

const normalizeProductResponse = (response: ProductResponse): ProductResponse => {
  return {
    ...response,
    data: {
      ...response.data,
      product: normalizeProduct(response.data.product),
    },
  };
};

export const getAllProducts = async (
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get("/api/products", { params });
  return normalizeProductsResponse(response.data as ProductsResponse);
};

export const getProductById = async (id: string): Promise<ProductResponse> => {
  const response = await apiClient.get(`/api/products/${id}`);
  return normalizeProductResponse(response.data as ProductResponse);
};

export const getProductsByCategory = async (
  categoryId: string,
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get(`/api/products/category/${categoryId}`, {
    params,
  });
  return normalizeProductsResponse(response.data as ProductsResponse);
};

export const getSellerProducts = async (
  params?: QueryParams,
): Promise<ProductsResponse> => {
  const response = await apiClient.get("/api/products/seller/my-products", {
    params,
  });
  return normalizeProductsResponse(response.data as ProductsResponse);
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

  const response = await apiClient.post("/api/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return normalizeProductResponse(response.data as ProductResponse);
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

  const response = await apiClient.patch(`/api/products/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return normalizeProductResponse(response.data as ProductResponse);
};

export const deleteProduct = async (id: string): Promise<MessageResponse> => {
  const response = await apiClient.delete(`/api/products/${id}`);
  return response.data;
};

export const adminDeleteProduct = async (
  id: string,
): Promise<MessageResponse> => {
  try {
    const response = await apiClient.delete(`/api/products/admin/${id}`, {
      timeout: 15_000,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      const fallbackResponse = await apiClient.delete(`/api/products/${id}`, {
        timeout: 15_000,
      });
      return fallbackResponse.data;
    }
    throw error;
  }
};
