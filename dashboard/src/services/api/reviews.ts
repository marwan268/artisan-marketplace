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

export interface ReviewReply {
  user: string | ReviewUser;
  comment: string;
  createdAt?: string;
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
  replies?: ReviewReply[];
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

export interface AddReplyPayload {
  comment: string;
}

export const getProductReviews = async (
  productId: string,
  params?: { page?: number; limit?: number; sort?: string },
): Promise<ReviewsResponse> => {
  const response = await apiClient.get(`/api/reviews/product/${productId}`, { params });
  return response.data;
};

export const addReplyToReview = async (
  id: string,
  payload: AddReplyPayload,
): Promise<ReviewResponse> => {
  const response = await apiClient.post(`/api/reviews/${id}/reply`, payload);
  return response.data;
};

export interface AdminReviewEntityRef {
  _id?: string;
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  images?: string[];
}

export interface AdminReview {
  _id?: string;
  id?: string;
  rating: number;
  comment?: string;
  images?: string[];
  isVerifiedPurchase?: boolean;
  likesCount?: number;
  repliesCount?: number;
  createdAt?: string;
  updatedAt?: string;
  product?: AdminReviewEntityRef;
  artisan?: AdminReviewEntityRef;
  user?: AdminReviewEntityRef;
}

export interface AdminReviewsResponse {
  status: string;
  results: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    reviews: AdminReview[];
  };
}

export interface AdminDeleteReviewResponse {
  status: string;
  message: string;
}

export interface GetAdminReviewsParams {
  page?: number;
  limit?: number;
  search?: string;
  artisanSearch?: string;
  rating?: number;
  sort?: "newest" | "oldest" | "rating_high" | "rating_low";
}

const normalizeReview = (review: AdminReview): AdminReview => {
  const normalizedId = review.id ?? review._id;
  return {
    ...review,
    id: normalizedId,
    _id: normalizedId,
    product: review.product
      ? {
          ...review.product,
          id: review.product.id ?? review.product._id,
          _id: review.product.id ?? review.product._id,
        }
      : undefined,
    artisan: review.artisan
      ? {
          ...review.artisan,
          id: review.artisan.id ?? review.artisan._id,
          _id: review.artisan.id ?? review.artisan._id,
        }
      : undefined,
    user: review.user
      ? {
          ...review.user,
          id: review.user.id ?? review.user._id,
          _id: review.user.id ?? review.user._id,
        }
      : undefined,
  };
};

export const getAdminReviews = async (
  params?: GetAdminReviewsParams,
): Promise<AdminReviewsResponse> => {
  const response = await apiClient.get("/api/reviews/admin", { params });
  const payload = response.data as AdminReviewsResponse;

  return {
    ...payload,
    data: {
      ...payload.data,
      reviews: (payload.data?.reviews ?? []).map(normalizeReview),
    },
  };
};

export const deleteAdminReview = async (
  reviewId: string,
): Promise<AdminDeleteReviewResponse> => {
  const response = await apiClient.delete(`/api/reviews/admin/${reviewId}`);
  return response.data;
};
