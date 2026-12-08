import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AUTH_TOKEN_COOKIE,
  clearAuthCookies,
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

  return clearAuthCookies(NextResponse.json({ ok: true }));
}
