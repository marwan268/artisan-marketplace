import apiClient from "@/services/api/client";

export type UserRole = "user" | "artisan" | "admin";
export type ArtisanVerificationStatus = "pending" | "approved" | "rejected";

export interface AdminUser {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isVerified?: boolean;
  profileImage?: string;
  specialty?: string;
  location?: string;
  artisanVerificationStatus?: ArtisanVerificationStatus;
  artisanVerificationDocumentUrl?: string;
  artisanVerificationReviewNote?: string;
  artisanVerificationReviewedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UsersListResponse {
  status: string;
  results: number;
  data: {
    users: AdminUser[];
  };
}

export interface UserResponse {
  status: string;
  message?: string;
  data: {
    user: AdminUser;
  };
}

export interface DeleteUserResponse {
  status: string;
  message: string;
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: UserRole;
  isVerified?: boolean;
}

export interface UpdateCurrentUserPayload {
  firstName?: string;
  lastName?: string;
  profileImage?: File;
}

const normalizeUser = (user: AdminUser): AdminUser => {
  const normalizedId = user.id ?? user._id;
  if (!normalizedId) return user;
  return {
    ...user,
    id: normalizedId,
    _id: normalizedId,
  };
};

export const getUsers = async (): Promise<UsersListResponse> => {
  const response = await apiClient.get("/api/users");
  const payload = response.data as UsersListResponse;

  return {
    ...payload,
    data: {
      ...payload.data,
      users: (payload.data?.users ?? []).map(normalizeUser),
    },
  };
};

export const updateUser = async (
  userId: string,
  payload: UpdateUserPayload,
): Promise<UserResponse> => {
  const response = await apiClient.patch(`/api/users/${userId}`, payload);
  const data = response.data as UserResponse;

  return {
    ...data,
    data: {
      ...data.data,
      user: normalizeUser(data.data.user),
    },
  };
};

export const deleteUser = async (userId: string): Promise<DeleteUserResponse> => {
  const response = await apiClient.delete(`/api/users/${userId}`);
  return response.data;
};

export const updateCurrentUser = async (
  payload: UpdateCurrentUserPayload,
): Promise<UserResponse> => {
  const formData = new FormData();

  if (payload.firstName !== undefined) {
    formData.append("firstName", payload.firstName);
  }

  if (payload.lastName !== undefined) {
    formData.append("lastName", payload.lastName);
  }

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  const response = await apiClient.patch("/api/users/me", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  const data = response.data as UserResponse;
  return {
    ...data,
    data: {
      ...data.data,
      user: normalizeUser(data.data.user),
    },
  };
};
