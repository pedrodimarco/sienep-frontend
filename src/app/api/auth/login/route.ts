import { NextResponse } from "next/server";
import {
  decodeJwtPayload,
  getRemainingSeconds,
  isTokenUnexpired,
} from "@/lib/auth/jwt";
import {
  AUTH_NAME_COOKIE,
  AUTH_TOKEN_COOKIE,
  getAuthCookieOptions,
  getBackendApiUrl,
} from "@/lib/auth/session";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

interface BackendLoginResponse {
  token?: string;
  nombre?: string;
}

interface BackendErrorResponse {
  message?: string;
  fieldErrors?: Array<{ field: string; message: string }>;
}

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { message: "Los datos enviados no son válidos." },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Ingresá tu correo electrónico y contraseña." },
      { status: 400 },
    );
  }

  let backendResponse: Response;

  try {
    backendResponse = await fetch(`${getBackendApiUrl()}/api/auth/v1/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "No se pudo conectar con el servidor de autenticación. Intentá nuevamente.",
      },
      { status: 503 },
    );
  }

  if (!backendResponse.ok) {
    let errorData: BackendErrorResponse | null = null;
    try {
      errorData = (await backendResponse.json()) as BackendErrorResponse;
    } catch {
      errorData = null;
    }

    const status =
      backendResponse.status >= 400 && backendResponse.status < 500
        ? backendResponse.status
        : 502;

    return NextResponse.json(
      {
        message: errorData?.message ?? "No se pudo iniciar sesión.",
        fieldErrors: errorData?.fieldErrors,
      },
      { status },
    );
  }

  let data: BackendLoginResponse;
  try {
    data = (await backendResponse.json()) as BackendLoginResponse;
  } catch {
    return NextResponse.json(
      { message: "Respuesta inesperada del servidor." },
      { status: 502 },
    );
  }

  if (!data.token) {
    return NextResponse.json(
      { message: "No se recibió el token de sesión." },
      { status: 502 },
    );
  }

  const payload = decodeJwtPayload(data.token);
  if (!isTokenUnexpired(payload)) {
    return NextResponse.json(
      { message: "El token recibido no es válido." },
      { status: 502 },
    );
  }

  const maxAge = getRemainingSeconds(payload);
  const nombre = data.nombre?.trim() || payload.sub;
  const roles = Array.isArray(payload.roles)
    ? payload.roles.map((role) => String(role))
    : [];

  const response = NextResponse.json({
    user: {
      email: payload.sub,
      nombre,
      roles,
    },
  });

  response.cookies.set(AUTH_TOKEN_COOKIE, data.token, getAuthCookieOptions(maxAge));
  response.cookies.set(AUTH_NAME_COOKIE, nombre, getAuthCookieOptions(maxAge));

  return response;
}
