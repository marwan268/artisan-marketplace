import apiClient from "@/services/api/client";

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

export interface OrderItem {
  product: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface Order {
  _id?: string;
  id?: string;
  user: string;
  seller?: string;
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
  status: string;
  isPaid: boolean;
  isDelivered?: boolean;
  orderNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateOrderInput {
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  shippingPrice: number;
  taxPrice: number;
  notes?: string;
}

export interface OrdersResponse {
  status: string;
  results?: number;
  data: {
    orders: Order[];
  };
}

export interface OrderResponse {
  status: string;
  data: {
    order: Order;
  };
  message?: string;
}

export const createOrder = async (
  payload: CreateOrderInput,
): Promise<OrderResponse> => {
  const response = await apiClient.post("/orders", payload);
  return response.data;
};

export const getMyOrders = async (): Promise<OrdersResponse> => {
  const response = await apiClient.get("/orders/my-orders");
  return response.data;
};

export const getOrders = async (): Promise<OrdersResponse> => {
  const response = await apiClient.get("/orders");
  return response.data;
};

export const getOrderById = async (id: string): Promise<OrderResponse> => {
  const response = await apiClient.get(`/orders/${id}`);
  return response.data;
};

export const getSellerOrders = async (): Promise<OrdersResponse> => {
  const response = await apiClient.get("/orders/seller/orders");
  return response.data;
};

export const updateOrderStatus = async (
  id: string,
  payload: { status: string },
): Promise<OrderResponse> => {
  const response = await apiClient.patch(`/orders/${id}/status`, payload);
  return response.data;
};

export const markOrderAsPaid = async (
  id: string,
  payload: { paymentMethod: string; transactionId: string },
): Promise<OrderResponse> => {
  const response = await apiClient.patch(`/orders/${id}/mark-paid`, payload);
  return response.data;
};

export const deleteOrder = async (
  id: string,
): Promise<{ status: string; message: string }> => {
  const response = await apiClient.delete(`/orders/${id}`);
  return response.data;
};
