import type { UserRole } from "./types";

export const SITE_NAME = "Fieldbook";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

export const SERVER_API_URL =
  process.env.API_URL?.replace(/\/+$/, "") || API_URL;

export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export const AUTH_COOKIE_NAME = "fieldbook_token";

// Unslop single easing curve across all Motion transitions
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export function getDashboardPathForRole(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "owner") return "/dashboard/owner";
  return "/dashboard/player";
}

export function sanitizeNextPath(nextPath: string | null | undefined): string | null {
  if (!nextPath) return null;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) return null;
  return nextPath;
}

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
