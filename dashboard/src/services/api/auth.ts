import apiClient from "@/services/api/client";

export interface AuthUser {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "user" | "artisan" | "admin";
  isVerified?: boolean;
}

export interface AuthResponse {
  status: string;
  message?: string;
  token?: string;
  data?: {
    user?: AuthUser;
  };
}

export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  passwordConfirm: string;
  role: "artisan";
  artisanProof?: File;
}

export interface LoginInput {
  email: string;
  password: string;
  desiredRole: "artisan";
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  password: string;
  passwordConfirm: string;
}

export const signup = async (payload: SignupInput): Promise<AuthResponse> => {
  const response = await apiClient.post("/api/auth/signup", payload);
  return response.data;
};

export const login = async (payload: LoginInput): Promise<AuthResponse> => {
  const response = await apiClient.post("/api/auth/login", payload);
  return response.data;
};

export const forgotPassword = async (
  payload: ForgotPasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post("/api/auth/forgot-password", payload);
  return response.data;
};

export const resetPassword = async (
  token: string,
  payload: ResetPasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.patch(`/api/auth/reset-password/${token}`, payload);
  return response.data;
};
