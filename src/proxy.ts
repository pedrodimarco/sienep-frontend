import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJwtPayload, isTokenUnexpired } from "@/lib/auth/jwt";
import { AUTH_TOKEN_COOKIE } from "@/lib/auth/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  const hasValidSession = token
    ? isTokenUnexpired(decodeJwtPayload(token))
    : false;

  if (pathname.startsWith("/panel") && !hasValidSession) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && hasValidSession) {
    const panelUrl = new URL("/panel", request.url);
    return NextResponse.redirect(panelUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*", "/login"],
};
