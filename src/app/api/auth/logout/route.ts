import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AUTH_NAME_COOKIE,
  AUTH_TOKEN_COOKIE,
  getAuthCookieOptions,
  getBackendApiUrl,
} from "@/lib/auth/session";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

  if (token) {
    try {
      await fetch(`${getBackendApiUrl()}/api/auth/v1/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
    } catch {
      // Aunque el backend no responda, limpiamos la sesión local para no bloquear el cierre.
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_TOKEN_COOKIE, "", getAuthCookieOptions(0));
  response.cookies.set(AUTH_NAME_COOKIE, "", getAuthCookieOptions(0));

  return response;
}
