import apiClient from "@/services/api/client";

export interface AuthUser {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  role: "user" | "artisan" | "admin";
  isVerified?: boolean;
  profileImage?: string;
  bio?: string;
  specialty?: string;
  location?: string;
  locationCoordinates?: { lat: number; lng: number };
  language?: "en" | "fr" | "ar";
  artisanVerificationStatus?: "pending" | "approved" | "rejected";
  artisanVerificationDocumentUrl?: string;
  artisanVerificationReviewNote?: string;
  artisanVerificationReviewedAt?: string;
}

export interface AuthResponse {
  status: string;
  message?: string;
  token?: string;
  data?: {
    user?: AuthUser;
  };
}

export interface CurrentUserResponse {
  status: string;
  data: {
    user: AuthUser;
  };
}

export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  passwordConfirm: string;
  role: "artisan";
  artisanProof: File;
}

export interface LoginInput {
  email: string;
  password: string;
  portal: "dashboard";
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResendVerificationInput {
  email: string;
}

export interface ResetPasswordInput {
  password: string;
  passwordConfirm: string;
}

export interface UpdatePasswordInput {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

export const signup = async (payload: SignupInput): Promise<AuthResponse> => {
  const formData = new FormData();
  formData.append("firstName", payload.firstName);
  formData.append("lastName", payload.lastName);
  formData.append("email", payload.email);
  formData.append("password", payload.password);
  formData.append("passwordConfirm", payload.passwordConfirm);
  formData.append("role", payload.role);
  formData.append("artisanProof", payload.artisanProof);

  const response = await apiClient.post("/api/auth/signup", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const login = async (payload: LoginInput): Promise<AuthResponse> => {
  const response = await apiClient.post("/api/auth/login", payload);
  return response.data;
};

export const verifyEmail = async (token: string): Promise<AuthResponse> => {
  const response = await apiClient.get(`/api/auth/verify-email/${token}`);
  return response.data;
};

export const getCurrentUser = async (): Promise<CurrentUserResponse> => {
  const response = await apiClient.get("/api/users/me");
  return response.data;
};

export const resendVerificationEmail = async (
  payload: ResendVerificationInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post("/api/auth/resend-verification", payload);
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

export const updatePassword = async (
  payload: UpdatePasswordInput,
): Promise<AuthResponse> => {
  const response = await apiClient.patch("/api/auth/update-password", payload);
  return response.data;
};
