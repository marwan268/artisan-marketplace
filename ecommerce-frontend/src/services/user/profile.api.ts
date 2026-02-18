import { apiRequest } from "@/services/api/client";

const TOKEN_STORAGE_KEY = "auth_token";

export type ClientProfile = {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  profileImagePublicId?: string;
  role?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type ClientProfileResponse = {
  status: string;
  message?: string;
  data: {
    user: ClientProfile;
  };
};

export type UpdateClientProfilePayload = {
  firstName: string;
  lastName: string;
  profileImage?: string;
  profileImagePublicId?: string;
};

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export async function getCurrentClientProfile() {
  return apiRequest<ClientProfileResponse>("/users/me", {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export async function updateCurrentClientProfile(payload: UpdateClientProfilePayload) {
  return apiRequest<ClientProfileResponse>("/users/me", {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: payload,
  });
}
