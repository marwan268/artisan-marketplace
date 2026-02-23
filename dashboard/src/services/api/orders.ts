import apiClient from "@/services/api/client";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderUserRef {
  _id: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export interface OrderSellerRef {
  _id: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  shopName?: string;
  phone?: string;
}

export interface OrderItemProduct {
  _id: string;
  id?: string;
  name: string;
  images?: string[];
  slug?: string;
  price?: number;
  categories?: Array<{ _id: string; name: string; slug: string }>;
}

export interface OrderItem {
  product: string | OrderItemProduct;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email?: string;
}

export interface Order {
  _id: string;
  id?: string;
  orderNumber?: string;
  user: OrderUserRef | string;
  seller: OrderSellerRef | string;
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  status?: string;
  search?: string;
  user?: string;
  seller?: string;
  startDate?: string;
  endDate?: string;
  isPaid?: string;
  isDelivered?: string;
  minTotal?: string;
  maxTotal?: string;
}

export interface PaginatedOrdersResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  pages: number;
  data: {
    orders: Order[];
  };
}

export interface SingleOrderResponse {
  status: string;
  data: {
    order: Order;
  };
}

export interface OrderActionResponse {
  status: string;
  message: string;
  data: {
    order: Order;
  };
}

const normalizeOrder = (order: Order): Order => {
  const id = order._id ?? order.id;
  return { ...order, _id: id!, id: id };
};

const normalizePaginatedResponse = (
  res: PaginatedOrdersResponse,
): PaginatedOrdersResponse => ({
  ...res,
  data: {
    ...res.data,
    orders: (res.data.orders ?? []).map(normalizeOrder),
  },
});

export const getSellerOrdersFiltered = async (
  params?: OrderQueryParams,
): Promise<PaginatedOrdersResponse> => {
  const response = await apiClient.get("/api/orders/seller/orders/filtered", {
    params,
  });
  return normalizePaginatedResponse(response.data);
};

export const getAdminOrders = async (
  params?: OrderQueryParams,
): Promise<PaginatedOrdersResponse> => {
  const response = await apiClient.get("/api/orders", {
    params,
  });
  return normalizePaginatedResponse(response.data);
};

export const getOrderById = async (id: string): Promise<SingleOrderResponse> => {
  const response = await apiClient.get(`/api/orders/${id}`);
  const data = response.data as SingleOrderResponse;
  return {
    ...data,
    data: { order: normalizeOrder(data.data.order) },
  };
};

export const updateOrderStatus = async ({
  id,
  status,
  notes,
}: {
  id: string;
  status: OrderStatus;
  notes?: string;
}): Promise<OrderActionResponse> => {
  const response = await apiClient.patch(`/api/orders/${id}/status`, {
    status,
    ...(notes ? { notes } : {}),
  });
  return response.data;
};

export const updateAdminOrderStatus = async ({
  id,
  status,
  notes,
}: {
  id: string;
  status: OrderStatus;
  notes?: string;
}): Promise<OrderActionResponse> => {
  const response = await apiClient.patch(`/api/orders/admin/${id}/status`, {
    status,
    ...(notes ? { notes } : {}),
  });
  return response.data;
};

export const markOrderAsPaid = async (id: string): Promise<OrderActionResponse> => {
  const response = await apiClient.patch(`/api/orders/${id}/mark-paid`, {});
  return response.data;
};

export const markAdminOrderAsPaid = async (
  id: string,
): Promise<OrderActionResponse> => {
  const response = await apiClient.patch(`/api/orders/admin/${id}/mark-paid`, {});
  return response.data;
};

export const deleteAdminOrder = async (
  id: string,
): Promise<{ status: string; message: string }> => {
  const response = await apiClient.delete(`/api/orders/admin/${id}`);
  return response.data;
};
