import type { AuthUser, JwtClaims } from '@/types/auth.types';

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwt(token: string): JwtClaims | null {
  try {
    const parts = token.trim().split('.');
    if (parts.length !== 3) return null;
    const payloadJson = base64UrlDecode(parts[1]);
    const parsed = JSON.parse(payloadJson) as Partial<JwtClaims>;
    if (!parsed.sub) return null;
    return {
      sub: String(parsed.sub),
      email: parsed.email ? String(parsed.email) : '',
      iat: Number(parsed.iat || 0),
      exp: Number(parsed.exp || 0),
    };
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, bufferSeconds = 5): boolean {
  const claims = decodeJwt(token);
  if (!claims || !claims.exp) return true;
  return claims.exp * 1000 <= Date.now() + bufferSeconds * 1000;
}

export function extractAuthUserFromToken(
  token: string,
  fallbackName?: string | null
): AuthUser | null {
  const claims = decodeJwt(token);
  if (!claims) return null;
  const parsedId = Number(claims.sub);
  if (!Number.isFinite(parsedId)) return null;

  return {
    id: parsedId,
    email: claims.email,
    name: fallbackName ?? null,
    tokenIssuedAt: claims.iat || null,
    tokenExpiresAt: claims.exp || null,
  };
}

