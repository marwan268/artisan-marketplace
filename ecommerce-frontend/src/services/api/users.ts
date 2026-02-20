import apiClient from "@/services/api/client";

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  language?: "en" | "fr" | "ar";
  profileImage?: string;
  bio?: string;
  specialty?: string;
  location?: string;
  role: "user" | "artisan" | "admin";
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Artisan {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  bio?: string;
  specialty?: string;
  location?: string;
  createdAt?: string;
  productCount: number;
  averageRating: number;
  totalReviews: number;
}

export interface UsersResponse {
  status: string;
  results?: number;
  data: {
    users: User[];
  };
}

export interface ArtisansResponse {
  status: string;
  results?: number;
  data: {
    artisans: Artisan[];
  };
}

export interface UserResponse {
  status: string;
  message?: string;
  data: {
    user: User;
  };
}

export const getCurrentUser = async (): Promise<UserResponse> => {
  const response = await apiClient.get("/users/me");
  return response.data;
};

export const updateCurrentUser = async (payload: {
  firstName?: string;
  lastName?: string;
  language?: "en" | "fr" | "ar";
  profileImage?: File;
}): Promise<UserResponse> => {
  const formData = new FormData();

  if (payload.firstName) formData.append("firstName", payload.firstName);
  if (payload.lastName) formData.append("lastName", payload.lastName);
  if (payload.language) formData.append("language", payload.language);
  if (payload.profileImage) formData.append("profileImage", payload.profileImage);

  const response = await apiClient.patch("/users/me", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteCurrentUser = async (): Promise<{
  status: string;
  message: string;
}> => {
  const response = await apiClient.delete("/users/me");
  return response.data;
};

export const getUsers = async (): Promise<UsersResponse> => {
  const response = await apiClient.get("/users");
  return response.data;
};

export const getUserById = async (id: string): Promise<UserResponse> => {
  const response = await apiClient.get(`/users/${id}`);
  return response.data;
};

export const getArtisans = async (): Promise<ArtisansResponse> => {
  const response = await apiClient.get("/users/artisans");
  return response.data;
};

export const createUser = async (payload: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: "user" | "artisan" | "admin";
}): Promise<UserResponse> => {
  const response = await apiClient.post("/users", payload);
  return response.data;
};

export const updateUser = async (
  id: string,
  payload: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    profileImage: string;
    role: "user" | "artisan" | "admin";
    isVerified: boolean;
  }>,
): Promise<UserResponse> => {
  const response = await apiClient.patch(`/users/${id}`, payload);
  return response.data;
};

export const deleteUser = async (
  id: string,
): Promise<{ status: string; message: string }> => {
  const response = await apiClient.delete(`/users/${id}`);
  return response.data;
};
