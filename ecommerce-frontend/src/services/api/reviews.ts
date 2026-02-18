import apiClient from "@/services/api/client";

export interface Review {
  _id: string;
  user: string;
  product: string;
  rating: number;
  comment: string;
  likes?: string[];
  reply?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewsResponse {
  status: string;
  results?: number;
  data: {
    reviews: Review[];
  };
}

export interface ReviewResponse {
  status: string;
  data: {
    review: Review;
  };
  message?: string;
}

export const getProductReviews = async (
  productId: string,
): Promise<ReviewsResponse> => {
  const response = await apiClient.get(`/reviews/product/${productId}`);
  return response.data;
};

export const getReviewById = async (id: string): Promise<ReviewResponse> => {
  const response = await apiClient.get(`/reviews/${id}`);
  return response.data;
};

export const createReview = async (payload: unknown): Promise<ReviewResponse> => {
  const response = await apiClient.post("/reviews", payload);
  return response.data;
};

export const updateReview = async (
  id: string,
  payload: unknown,
): Promise<ReviewResponse> => {
  const response = await apiClient.patch(`/reviews/${id}`, payload);
  return response.data;
};

export const deleteReview = async (
  id: string,
): Promise<{ status: string; message: string }> => {
  const response = await apiClient.delete(`/reviews/${id}`);
  return response.data;
};

export const getMyReviews = async (): Promise<ReviewsResponse> => {
  const response = await apiClient.get("/reviews/user/my-reviews");
  return response.data;
};

export const addReplyToReview = async (
  id: string,
  payload: { reply: string },
): Promise<ReviewResponse> => {
  const response = await apiClient.post(`/reviews/${id}/reply`, payload);
  return response.data;
};

export const toggleLikeReview = async (id: string): Promise<ReviewResponse> => {
  const response = await apiClient.post(`/reviews/${id}/like`);
  return response.data;
};
