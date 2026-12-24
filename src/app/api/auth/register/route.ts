import { NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/config";
import { attachAuthCookie } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const upstream = await fetch(`${SERVER_API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(data, { status: upstream.status });
    }

    const { token, ...safeBody } = data as {
      token?: string;
      [key: string]: unknown;
    };
    const response = NextResponse.json(safeBody, { status: upstream.status });
    if (token) {
      attachAuthCookie(response, token);
    }
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach the authentication server." },
      { status: 502 }
    );
  }
}
