import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getAuthToken,
  getBackendApiUrl,
} from "@/lib/auth/session";

interface BackendErrorResponse {
  message?: string;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const token = await getAuthToken();

  if (!token) {
    return clearAuthCookies(new NextResponse(null, { status: 401 }));
  }

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { message: "El identificador del estudiante no es válido." },
      { status: 400 },
    );
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetch(
      `${getBackendApiUrl()}/api/estudiante/v1/${id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );
  } catch {
    return NextResponse.json(
      { message: "No se pudo conectar con el servidor. Intentá nuevamente." },
      { status: 503 },
    );
  }

  if (backendResponse.status === 401) {
    return clearAuthCookies(new NextResponse(null, { status: 401 }));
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

    const fallbackMessage =
      status === 404
        ? "No se encontró el estudiante."
        : status === 403
          ? "No tenés permisos para ver esta ficha."
          : "No se pudo cargar la ficha del estudiante.";

    return NextResponse.json(
      { message: errorData?.message ?? fallbackMessage },
      { status },
    );
  }

  const text = await backendResponse.text();
  return new NextResponse(text, {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
