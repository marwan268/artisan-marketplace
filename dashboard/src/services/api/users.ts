import apiClient from "@/services/api/client";
import type { AuthUser } from "@/services/api/auth";

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  bio?: string;
  specialty?: string;
  location?: string;
  language?: "en" | "fr" | "ar";
  profileImage?: File;
  locationLat?: number;
  locationLng?: number;
}

export interface UpdateProfileResponse {
  status: string;
  message: string;
  data: { user: AuthUser };
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

export interface ChangePasswordResponse {
  status: string;
  message: string;
  token?: string;
  data?: { user: AuthUser };
}

export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<UpdateProfileResponse> => {
  const formData = new FormData();

  (Object.keys(payload) as (keyof UpdateProfilePayload)[]).forEach((key) => {
    const value = payload[key];
    if (value !== undefined && value !== null) {
      formData.append(key, value instanceof File ? value : String(value));
    }
  });

  const response = await apiClient.patch("/api/users/me", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const changePassword = async (
  payload: ChangePasswordPayload,
): Promise<ChangePasswordResponse> => {
  const response = await apiClient.patch("/api/auth/update-password", payload);
  return response.data;
};
