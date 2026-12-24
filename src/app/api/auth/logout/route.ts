import { NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/config";
import { clearAuthCookie, getAuthTokenFromCookie } from "@/lib/auth-server";

export async function POST() {
  const token = await getAuthTokenFromCookie();
  if (token) {
    try {
      await fetch(`${SERVER_API_URL}/api/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
    } catch {
      // Clear local session cookie even if backend is temporarily unreachable
    }
  }

  const response = NextResponse.json({
    success: true,
    message: "Signed out successfully.",
  });
  clearAuthCookie(response);
  return response;
}
