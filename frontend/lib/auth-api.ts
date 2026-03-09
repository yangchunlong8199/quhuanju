import { apiGet, apiPost, apiPut } from "./api";

export interface User {
  id: number;
  phone: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  interestTags: string[];
  trustScore: number;
  isPhoneVerified: boolean;
  isAdmin?: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export async function sendCode(phone: string): Promise<{ success: boolean }> {
  return apiPost("/auth/send-code", { phone });
}

export async function register(params: {
  phone: string;
  code: string;
  displayName?: string;
  password?: string;
  interestTags?: string[];
}): Promise<AuthResponse> {
  return apiPost("/auth/register", params);
}

export async function login(phone: string, code: string): Promise<AuthResponse> {
  return apiPost("/auth/login", { phone, code });
}

export async function refreshToken(refreshToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  return apiPost("/auth/refresh", { refreshToken });
}

export async function getMe(token: string): Promise<User> {
  return apiGet("/me", token);
}

export async function updateMe(
  token: string,
  data: { displayName?: string; avatarUrl?: string; bio?: string; interestTags?: string[] }
): Promise<User> {
  return apiPut("/me", data, token);
}
