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
  locationCoordinates?: {
    lat: number;
    lng: number;
  };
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
  locationCoordinates?: {
    lat: number;
    lng: number;
  };
  createdAt?: string;
  productCount: number;
  averageRating: number;
  totalReviews: number;
}

export interface ArtisanProductPreview {
  _id: string;
  name: string;
  images?: string[];
  price?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
}

export interface ArtisanDetail extends Artisan {
  recentProducts: ArtisanProductPreview[];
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

export interface ArtisanDetailResponse {
  status: string;
  data: {
    artisan: ArtisanDetail;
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
  bio?: string;
  specialty?: string;
  location?: string;
  locationCoordinates?: { lat: number; lng: number };
}): Promise<UserResponse> => {
  const formData = new FormData();

  if (payload.firstName) formData.append("firstName", payload.firstName);
  if (payload.lastName) formData.append("lastName", payload.lastName);
  if (payload.language) formData.append("language", payload.language);
  if (payload.profileImage) formData.append("profileImage", payload.profileImage);
  if (payload.bio !== undefined) formData.append("bio", payload.bio);
  if (payload.specialty !== undefined) formData.append("specialty", payload.specialty);
  if (payload.location !== undefined) formData.append("location", payload.location);
  if (payload.locationCoordinates) {
    formData.append("locationLat", String(payload.locationCoordinates.lat));
    formData.append("locationLng", String(payload.locationCoordinates.lng));
  }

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

export const getArtisanById = async (
  id: string,
): Promise<ArtisanDetailResponse> => {
  const response = await apiClient.get(`/users/artisans/${id}`);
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
