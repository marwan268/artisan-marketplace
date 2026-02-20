import apiClient from "@/services/api/client";

type Role = "user" | "artisan" | "admin";

type QueryParams = {
  page?: number;
  limit?: number;
  sort?: string;
};

export type OverviewUserRef = {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export type OverviewOrder = {
  _id?: string;
  id?: string;
  orderNumber?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  totalPrice: number;
  isPaid?: boolean;
  createdAt?: string;
  user: string | OverviewUserRef;
  seller?: string | OverviewUserRef;
};

export type OverviewProduct = {
  _id?: string;
  id?: string;
  isActive?: boolean;
};

export type OverviewUser = {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  isVerified?: boolean;
};

export type OverviewCategory = {
  _id?: string;
  id?: string;
  name: string;
};

export type PaginatedOrdersResponse = {
  status: string;
  results?: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    orders: OverviewOrder[];
  };
};

export type OrdersListResponse = {
  status: string;
  results?: number;
  data: {
    orders: OverviewOrder[];
  };
};

export type PaginatedProductsResponse = {
  status: string;
  results?: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    products: OverviewProduct[];
  };
};

export type UsersResponse = {
  status: string;
  results?: number;
  data: {
    users: OverviewUser[];
  };
};

export type CategoriesResponse = {
  status: string;
  results?: number;
  data: {
    categories: OverviewCategory[];
  };
};

export const getAdminOrders = async (
  params?: QueryParams,
): Promise<PaginatedOrdersResponse> => {
  const response = await apiClient.get("/api/orders", {
    params: {
      page: 1,
      limit: 6,
      sort: "-createdAt",
      ...params,
    },
  });

  return response.data;
};

export const getSellerOrders = async (): Promise<OrdersListResponse> => {
  const response = await apiClient.get("/api/orders/seller/orders");
  return response.data;
};

export const getMarketplaceProducts = async (
  params?: QueryParams,
): Promise<PaginatedProductsResponse> => {
  const response = await apiClient.get("/api/products", {
    params: {
      page: 1,
      limit: 1,
      ...params,
    },
  });

  return response.data;
};

export const getSellerProducts = async (
  params?: QueryParams,
): Promise<PaginatedProductsResponse> => {
  const response = await apiClient.get("/api/products/seller/my-products", {
    params: {
      page: 1,
      limit: 1,
      ...params,
    },
  });

  return response.data;
};

export const getUsers = async (): Promise<UsersResponse> => {
  const response = await apiClient.get("/api/users");
  return response.data;
};

export const getCategories = async (): Promise<CategoriesResponse> => {
  const response = await apiClient.get("/api/categories");
  return response.data;
};
