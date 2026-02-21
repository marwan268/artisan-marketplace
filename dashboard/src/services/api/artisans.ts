import apiClient from "@/services/api/client";

export type ArtisanVerificationStatus = "pending" | "approved" | "rejected";

export interface AdminArtisan {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  specialty?: string;
  location?: string;
  isVerified?: boolean;
  artisanVerificationStatus: ArtisanVerificationStatus;
  artisanVerificationDocumentUrl?: string;
  artisanVerificationReviewNote?: string;
  artisanVerificationReviewedAt?: string;
  createdAt?: string;
}

export interface ArtisanVerificationListResponse {
  status: string;
  results: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    artisans: AdminArtisan[];
  };
}

export interface ReviewArtisanPayload {
  status: "approved" | "rejected";
  reviewNote?: string;
}

export interface ReviewArtisanResponse {
  status: string;
  message: string;
  data: {
    user: AdminArtisan;
  };
}

export interface GetArtisanVerificationParams {
  status?: ArtisanVerificationStatus;
  page?: number;
  limit?: number;
  search?: string;
  sort?: "newest" | "oldest" | "name" | "reviewed";
}

export const getArtisanVerificationRequests = async (
  params?: GetArtisanVerificationParams,
): Promise<ArtisanVerificationListResponse> => {
  const response = await apiClient.get("/api/users/artisan-verifications", {
    params,
  });

  return response.data;
};

export const reviewArtisanVerification = async (
  artisanId: string,
  payload: ReviewArtisanPayload,
): Promise<ReviewArtisanResponse> => {
  const response = await apiClient.patch(
    `/api/users/${artisanId}/artisan-verification`,
    payload,
  );

  return response.data;
};
