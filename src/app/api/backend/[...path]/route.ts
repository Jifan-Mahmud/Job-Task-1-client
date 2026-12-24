import { NextRequest, NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/config";
import { getAuthTokenFromCookie } from "@/lib/auth-server";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

async function proxyRequest(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  if (!path || path.length === 0) {
    return NextResponse.json(
      { success: false, message: "Missing backend path." },
      { status: 400 }
    );
  }

  const safeSegments = path.filter((segment) => segment && segment !== "..");
  const targetUrl = new URL(`${SERVER_API_URL}/api/${safeSegments.join("/")}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  const origin = request.headers.get("origin") || request.nextUrl.origin;
  if (origin) {
    headers.set("Origin", origin);
  }

  const token = await getAuthTokenFromCookie();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const body = hasBody ? await request.text() : undefined;

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: hasBody && body ? body : undefined,
      cache: "no-store",
    });

    const responseText = await upstream.text();
    const responseHeaders = new Headers();
    const upstreamType = upstream.headers.get("content-type") || "application/json";
    responseHeaders.set("Content-Type", upstreamType);

    return new NextResponse(responseText, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach the Fieldbook API server." },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
