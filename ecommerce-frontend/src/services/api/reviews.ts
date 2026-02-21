import apiClient from "@/services/api/client";

export interface ReviewUser {
  _id: string;
  firstName: string;
  lastName: string;
}

export interface ReviewProductSummary {
  _id?: string;
  id?: string;
  name?: string;
  images?: string[];
  price?: number;
}

export interface Review {
  id?: string;
  _id: string;
  user: string | ReviewUser;
  product: string | ReviewProductSummary;
  rating: number;
  comment?: string;
  isVerifiedPurchase?: boolean;
  images?: string[];
  likes?: string[];
  replies?: Array<{
    user: string | ReviewUser;
    comment: string;
    createdAt?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewStatistics {
  totalReviews: number;
  averageRating: number;
  verifiedPurchaseCount: number;
  ratingDistribution: Array<{
    rating: number;
    count: number;
    percentage: number;
  }>;
}

export interface ReviewsResponse {
  status: string;
  total?: number;
  page?: number;
  pages?: number;
  results?: number;
  data: {
    reviews: Review[];
    statistics?: ReviewStatistics;
  };
}

export interface ReviewResponse {
  status: string;
  data: {
    review: Review;
  };
  message?: string;
}

export interface CreateReviewInput {
  product: string;
  rating: number;
  comment?: string;
  images?: File[];
}
export interface UpdateReviewInput {
  rating?: number;
  comment?: string;
  existingImages?: string[];
  newImages?: File[];
}

export interface ReviewEligibilityResponse {
  status: string;
  data: {
    canReview: boolean;
    hasPurchased: boolean;
    hasDeliveredPurchase: boolean;
    hasReviewed: boolean;
    reason: "already_reviewed" | "not_purchased" | "not_delivered" | null;
    orderId?: string | null;
    reviewId?: string | null;
  };
}

export interface ToggleLikeResponse {
  status: string;
  message?: string;
  data: {
    liked: boolean;
    likeCount: number;
  };
}

export const getProductReviews = async (
  productId: string,
  params?: { page?: number; limit?: number; sort?: string },
): Promise<ReviewsResponse> => {
  const response = await apiClient.get(`/reviews/product/${productId}`, { params });
  return response.data;
};

export const getReviewById = async (id: string): Promise<ReviewResponse> => {
  const response = await apiClient.get(`/reviews/${id}`);
  return response.data;
};

export const createReview = async (payload: unknown): Promise<ReviewResponse> => {
  const data = payload as CreateReviewInput;

  if (data.images && data.images.length > 0) {
    const formData = new FormData();
    formData.append("product", data.product);
    formData.append("rating", String(data.rating));
    if (data.comment) formData.append("comment", data.comment);
    data.images.forEach((file) => formData.append("images", file));

    const response = await apiClient.post("/reviews", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }

  const response = await apiClient.post("/reviews", {
    product: data.product,
    rating: data.rating,
    comment: data.comment,
  });
  return response.data;
};

export const getReviewEligibility = async (
  productId: string,
): Promise<ReviewEligibilityResponse> => {
  const response = await apiClient.get(`/reviews/product/${productId}/eligibility`);
  return response.data;
};

export const updateReview = async (
  id: string,
  payload: unknown,
): Promise<ReviewResponse> => {
  const data = payload as UpdateReviewInput;
  const hasFiles = Boolean(data.newImages && data.newImages.length > 0);
  const hasImageState = Boolean(data.existingImages);

  if (hasFiles || hasImageState) {
    const formData = new FormData();
    if (data.rating !== undefined) {
      formData.append("rating", String(data.rating));
    }
    if (data.comment !== undefined) {
      formData.append("comment", data.comment);
    }
    (data.existingImages ?? []).forEach((url) =>
      formData.append("existingImages", url),
    );
    (data.newImages ?? []).forEach((file) => formData.append("images", file));

    const response = await apiClient.patch(`/reviews/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }

  const response = await apiClient.patch(`/reviews/${id}`, {
    rating: data.rating,
    comment: data.comment,
  });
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
  payload: { comment: string },
): Promise<ReviewResponse> => {
  const response = await apiClient.post(`/reviews/${id}/reply`, payload);
  return response.data;
};

export const toggleLikeReview = async (id: string): Promise<ToggleLikeResponse> => {
  const response = await apiClient.post(`/reviews/${id}/like`);
  return response.data;
};
