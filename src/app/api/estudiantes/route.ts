import { NextResponse, type NextRequest } from "next/server";
import {
  clearAuthCookies,
  getAuthToken,
  getBackendApiUrl,
} from "@/lib/auth/session";

interface BackendErrorResponse {
  message?: string;
}

export async function GET(request: NextRequest) {
  const token = await getAuthToken();

  if (!token) {
    return clearAuthCookies(new NextResponse(null, { status: 401 }));
  }

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const backendUrl =
    query.length > 0
      ? `${getBackendApiUrl()}/api/estudiante/v1/buscar?q=${encodeURIComponent(query)}`
      : `${getBackendApiUrl()}/api/estudiante/v1`;

  let backendResponse: Response;
  try {
    backendResponse = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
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

    return NextResponse.json(
      {
        message:
          errorData?.message ?? "No se pudo obtener el listado de estudiantes.",
      },
      { status },
    );
  }

  const text = await backendResponse.text();
  return new NextResponse(text || "[]", {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
