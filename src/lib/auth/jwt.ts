export interface JwtPayload {
  sub?: string;
  roles?: string[];
  exp?: number;
  iat?: number;
  jti?: string;
}

function decodeBase64Url(segment: string): string | null {
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padding = (4 - (normalized.length % 4)) % 4;
    const base64 = normalized + "=".repeat(padding);
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(decoded);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return parsed as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenUnexpired(
  payload: JwtPayload | null,
  nowMs: number = Date.now(),
): payload is JwtPayload & { sub: string; exp: number } {
  if (!payload || typeof payload.sub !== "string" || payload.sub.length === 0) {
    return false;
  }

  if (typeof payload.exp !== "number") {
    return false;
  }

  return payload.exp * 1000 > nowMs;
}

export function getRemainingSeconds(
  payload: JwtPayload | null,
  fallbackSeconds = 7200,
): number {
  if (!payload || typeof payload.exp !== "number") {
    return fallbackSeconds;
  }

  const remaining = Math.floor(payload.exp - Date.now() / 1000);
  return remaining > 0 ? remaining : 0;
}
