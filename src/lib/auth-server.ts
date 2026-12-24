import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, SERVER_API_URL } from "./config";
import type { User } from "./types";

const isProd = process.env.NODE_ENV === "production";

export function attachAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthTokenFromCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function getServerSessionUser(): Promise<User | null> {
  const token = await getAuthTokenFromCookie();
  if (!token) return null;

  try {
    const response = await fetch(`${SERVER_API_URL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { success?: boolean; user?: User };
    return data.success && data.user ? data.user : null;
  } catch {
    return null;
  }
}
