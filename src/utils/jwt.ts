type JwtPayload = {
  exp?: number; // expiration time in seconds (optional)
  [key: string]: unknown; // allow other claims
};

export function getTokenExpiry(token: string | null): number | null {
  if (!token) return null;

  try {
    const base64Payload = token.split(".")[1];
    if (!base64Payload) return Date.now() + 60 * 1000;

    const payload = JSON.parse(atob(base64Payload)) as JwtPayload;

    // If token has exp → use it, else default 1 min
    return payload.exp ? payload.exp * 1000 : Date.now() + 60 * 1000;
  } catch {
    // fallback 2 min if decode fails
    return Date.now() + 60 * 2000;
  }
}
