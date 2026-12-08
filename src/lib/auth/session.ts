import { io } from "next/cache";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { decodeJwtPayload, isTokenUnexpired } from "./jwt";

export const AUTH_TOKEN_COOKIE = "sienep_token";
export const AUTH_NAME_COOKIE = "sienep_nombre";

export interface SessionUser {
  email: string;
  nombre: string;
  roles: string[];
}

export function getBackendApiUrl(): string {
  return (process.env.BACKEND_API_URL ?? "http://localhost:8080").replace(
    /\/+$/,
    "",
  );
}

export function getAuthCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set(AUTH_TOKEN_COOKIE, "", getAuthCookieOptions(0));
  response.cookies.set(AUTH_NAME_COOKIE, "", getAuthCookieOptions(0));
  return response;
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const payload = decodeJwtPayload(token);
  await io();
  if (!isTokenUnexpired(payload)) {
    return null;
  }

  const nombre = cookieStore.get(AUTH_NAME_COOKIE)?.value?.trim();
  const roles = Array.isArray(payload.roles)
    ? payload.roles.map((role) => String(role))
    : [];

  return {
    email: payload.sub,
    nombre: nombre && nombre.length > 0 ? nombre : payload.sub,
    roles,
  };
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const payload = decodeJwtPayload(token);
  await io();
  if (!isTokenUnexpired(payload)) {
    return null;
  }

  return token;
}
