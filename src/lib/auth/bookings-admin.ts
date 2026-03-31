import { timingSafeEqual } from "crypto";
export const ADMIN_SESSION_COOKIE = "ops_admin_session";
type CookieStoreLike = { get(name: string): { value: string } | undefined };

/**
 * Protects operational booking/payment listing APIs.
 * Set BOOKINGS_ADMIN_SECRET to a long random string (e.g. openssl rand -hex 32).
 * Callers must send: Authorization: Bearer <secret> OR header x-bookings-admin-secret: <secret>
 */
export function getBookingsAdminToken(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const t = auth.slice(7).trim();
    return t.length > 0 ? t : null;
  }
  const alt = request.headers.get("x-bookings-admin-secret")?.trim();
  if (alt && alt.length > 0) return alt;

  const cookieHeader = request.headers.get("cookie") ?? "";
  if (cookieHeader) {
    const parts = cookieHeader.split(";").map((p) => p.trim());
    const cookieKV = parts.find((p) => p.startsWith(`${ADMIN_SESSION_COOKIE}=`));
    if (cookieKV) {
      const token = decodeURIComponent(cookieKV.slice(`${ADMIN_SESSION_COOKIE}=`.length));
      return token.length > 0 ? token : null;
    }
  }
  return null;
}

export function isValidBookingsAdminToken(token: string | null | undefined): boolean {
  const configured = process.env.BOOKINGS_ADMIN_SECRET?.trim();
  if (!configured || !token) return false;
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(configured, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyBookingsAdminCookieStore(cookies: CookieStoreLike):
  | { ok: true }
  | { ok: false; status: number; error: string } {
  const configured = process.env.BOOKINGS_ADMIN_SECRET?.trim();
  if (!configured) {
    return {
      ok: false,
      status: 503,
      error: "Bookings admin API is not configured (BOOKINGS_ADMIN_SECRET).",
    };
  }
  const token = cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!isValidBookingsAdminToken(token)) {
    return { ok: false, status: 401, error: "Admin session required." };
  }
  return { ok: true };
}

export function verifyBookingsAdminRequest(request: Request):
  | { ok: true }
  | { ok: false; status: number; error: string } {
  if (!process.env.BOOKINGS_ADMIN_SECRET?.trim()) {
    return {
      ok: false,
      status: 503,
      error: "Bookings admin API is not configured (BOOKINGS_ADMIN_SECRET).",
    };
  }

  const token = getBookingsAdminToken(request);
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Use Authorization: Bearer <secret>.",
    };
  }

  if (!isValidBookingsAdminToken(token)) {
    return { ok: false, status: 401, error: "Invalid credentials." };
  }

  return { ok: true };
}
