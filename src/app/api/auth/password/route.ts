import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getAuthToken,
  getBackendApiUrl,
} from "@/lib/auth/session";

interface ChangePasswordBody {
  currentPassword?: unknown;
  newPassword?: unknown;
}

interface BackendErrorResponse {
  message?: string;
  fieldErrors?: Array<{ field: string; message: string }>;
}

export async function PUT(request: Request) {
  const token = await getAuthToken();

  if (!token) {
    return clearAuthCookies(new NextResponse(null, { status: 401 }));
  }

  let body: ChangePasswordBody;
  try {
    body = (await request.json()) as ChangePasswordBody;
  } catch {
    return NextResponse.json(
      { message: "Los datos enviados no son válidos." },
      { status: 400 },
    );
  }

  if (
    typeof body.currentPassword !== "string" ||
    typeof body.newPassword !== "string"
  ) {
    return NextResponse.json(
      { message: "Completá la contraseña actual y la nueva contraseña." },
      { status: 400 },
    );
  }

  const currentPassword = body.currentPassword;
  const newPassword = body.newPassword;

  let backendResponse: Response;
  try {
    backendResponse = await fetch(`${getBackendApiUrl()}/api/auth/v1/password`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      // Reenviar únicamente los campos del contrato, sin recortar ni transformar contraseñas.
      body: JSON.stringify({ currentPassword, newPassword }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "No se pudo conectar con el servidor. No podemos confirmar si el cambio se aplicó; intentá nuevamente.",
      },
      { status: 503 },
    );
  }

  if (backendResponse.status === 204) {
    return clearAuthCookies(new NextResponse(null, { status: 204 }));
  }

  if (backendResponse.status === 401) {
    return clearAuthCookies(new NextResponse(null, { status: 401 }));
  }

  if (backendResponse.status === 400) {
    let errorData: BackendErrorResponse | null = null;
    try {
      errorData = (await backendResponse.json()) as BackendErrorResponse;
    } catch {
      errorData = null;
    }

    return NextResponse.json(
      {
        message: errorData?.message ?? "Los datos ingresados no son válidos.",
        fieldErrors: errorData?.fieldErrors,
      },
      { status: 400 },
    );
  }

  return NextResponse.json(
    {
      message:
        "Ocurrió un error al procesar el cambio de contraseña. No podemos confirmar si se aplicó; intentá nuevamente.",
    },
    { status: 502 },
  );
}
