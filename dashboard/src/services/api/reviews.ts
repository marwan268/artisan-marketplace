import apiClient from "@/services/api/client";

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
