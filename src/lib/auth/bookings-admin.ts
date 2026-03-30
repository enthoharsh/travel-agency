import { timingSafeEqual } from "crypto";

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
  return alt && alt.length > 0 ? alt : null;
}

export function verifyBookingsAdminRequest(request: Request):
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

  const token = getBookingsAdminToken(request);
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Use Authorization: Bearer <secret>.",
    };
  }

  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: "Invalid credentials." };
  }

  return { ok: true };
}
