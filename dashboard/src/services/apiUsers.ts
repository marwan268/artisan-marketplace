const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
import { getToken } from "@/lib/authStorage";
import type { AuthUser } from "./apiAuth";

export interface CurrentUserResponse {
  status: string;
  data: { user: AuthUser };
}

export async function getCurrentUser(): Promise<CurrentUserResponse> {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Failed to fetch user");
  return data as CurrentUserResponse;
}

export interface UpdateCurrentUserPayload {
  firstName?: string;
  lastName?: string;
  profileImage?: string;
}

export async function updateCurrentUser(payload: UpdateCurrentUserPayload): Promise<CurrentUserResponse> {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/api/users/me`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Update failed");
  return data as CurrentUserResponse;
}

export async function deleteCurrentUser(): Promise<{ status: string; message: string }> {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/api/users/me`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Delete failed");
  return data;
}
