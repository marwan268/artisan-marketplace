import apiClient from "@/services/api/client";

export interface AuthUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "user" | "artisan" | "admin";
  profileImage?: string;
  isVerified: boolean;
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
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  password: string;
  passwordConfirm: string;
}

export const signup = async (payload: SignupInput): Promise<AuthResponse> => {
  const response = await apiClient.post("/auth/signup", payload);
  return response.data;
};

export const login = async (payload: LoginInput): Promise<AuthResponse> => {
  const response = await apiClient.post("/auth/login", payload);
  return response.data;
};

export const forgotPassword = async (
  payload: ForgotPasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post("/auth/forgot-password", payload);
  return response.data;
};

export const resetPassword = async (
  token: string,
  payload: ResetPasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.patch(`/auth/reset-password/${token}`, payload);
  return response.data;
};

export const resendVerificationEmail = async (
  payload: ForgotPasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post("/auth/resend-verification", payload);
  return response.data;
};

export const verifyEmail = async (token: string): Promise<AuthResponse> => {
  const response = await apiClient.get(`/auth/verify-email/${token}`);
  return response.data;
};

export const updatePassword = async (payload: {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}): Promise<AuthResponse> => {
  const response = await apiClient.patch("/auth/update-password", payload);
  return response.data;
};
