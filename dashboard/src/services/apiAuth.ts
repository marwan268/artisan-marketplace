const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
import { getToken } from "@/lib/authStorage";

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export interface AuthUser {
  id: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt?: string;
  profileImage?: string;
}

export interface SignUpResponse {
  status: string;
  message: string;
  token: string;
  data: { user: AuthUser };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: string;
  token: string;
  data: { user: AuthUser };
}

export async function signUp(payload: SignUpPayload): Promise<SignUpResponse> {
  const res = await fetch(`${API_BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? data?.error ?? `Registration failed (${res.status})`);
  return data as SignUpResponse;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? data?.error ?? "Login failed");
  return data as LoginResponse;
}

export async function verifyEmail(token: string): Promise<SignUpResponse> {
  const res = await fetch(`${API_BASE}/api/auth/verify-email/${token}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Verification failed");
  return data as SignUpResponse;
}

export interface ResendVerificationPayload {
  email: string;
}

export async function resendVerification(payload: ResendVerificationPayload): Promise<{ status: string; message: string }> {
  const res = await fetch(`${API_BASE}/api/auth/resend-verification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Failed to resend");
  return data;
}

export async function forgotPassword(payload: { email: string }): Promise<{ status: string; message: string }> {
  const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Request failed");
  return data;
}

export interface ResetPasswordPayload {
  password: string;
  passwordConfirm: string;
}

export interface ResetPasswordResponse {
  status: string;
  message: string;
  token: string;
  data: { user: AuthUser };
}

export async function resetPassword(token: string, payload: ResetPasswordPayload): Promise<ResetPasswordResponse> {
  const res = await fetch(`${API_BASE}/api/auth/reset-password/${token}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Reset failed");
  return data as ResetPasswordResponse;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

export interface UpdatePasswordResponse {
  status: string;
  message: string;
  token: string;
  data: { user: AuthUser };
}

export async function updatePassword(payload: UpdatePasswordPayload): Promise<UpdatePasswordResponse> {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/api/auth/update-password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? "Update failed");
  return data as UpdatePasswordResponse;
}
