export type UserRole = "player" | "owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  role: UserRole;
  provider: "credentials" | "google";
  isBlocked: boolean;
  createdAt: string;
}

export interface ApiErrorShape {
  success: false;
  message: string;
  details?: Array<{ field: string; message: string }>;
}

export interface AuthResponse {
  success: true;
  message: string;
  user: User;
}

export interface MeResponse {
  success: true;
  user: User;
}
