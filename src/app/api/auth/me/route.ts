import { NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/config";
import { clearAuthCookie, getAuthTokenFromCookie } from "@/lib/auth-server";

export async function GET() {
  const token = await getAuthTokenFromCookie();
  if (!token) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 }
    );
  }

  try {
    const upstream = await fetch(`${SERVER_API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      const response = NextResponse.json(data, { status: upstream.status });
      if (upstream.status === 401 || upstream.status === 403) {
        clearAuthCookie(response);
      }
      return response;
    }

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to verify session right now." },
      { status: 502 }
    );
  }
}
