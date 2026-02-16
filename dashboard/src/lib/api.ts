/**
 * API base URL. Set VITE_API_URL in .env for production.
 */
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export interface SignUpResponse {
  status: string;
  message: string;
  token: string;
  data: {
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
      isVerified: boolean;
      createdAt: string;
    };
  };
}

export async function signUp(payload: SignUpPayload): Promise<SignUpResponse> {
  const res = await fetch(`${API_BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data?.message ?? data?.error ?? `Registration failed (${res.status})`
    );
  }

  return data as SignUpResponse;
}