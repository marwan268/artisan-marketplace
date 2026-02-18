import { apiRequest } from "@/services/api/client";

export type LoginRequest = {
  email: string;
  password: string;
};

export type SignupRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  passwordConfirm: string;
};

export type ResendVerificationRequest = {
  email: string;
};

type AuthUser = {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role?: string;
  isVerified?: boolean;
};

export type AuthResponse = {
  status: string;
  message?: string;
  token: string;
  data: {
    user: AuthUser;
  };
};

export async function login(payload: LoginRequest) {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function signup(payload: SignupRequest) {
  return apiRequest<AuthResponse>("/auth/signup", {
    method: "POST",
    body: payload,
  });
}

export async function resendVerification(payload: ResendVerificationRequest) {
  return apiRequest<{ status: string; message?: string }>("/auth/resend-verification", {
    method: "POST",
    body: payload,
  });
}
