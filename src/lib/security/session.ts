import crypto from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Psypher Signed HttpOnly Session Cookies (Dimension 4 Hardening)
 *
 * Uses HMAC-SHA256 with constant-time signature verification so bearer tokens
 * do not need to remain in browser URLs, query parameters, or localStorage.
 *
 * Required in production: PSYPHER_SESSION_SECRET (>= 32 bytes random hex/base64).
 */

export const REPORT_SESSION_COOKIE = "psypher_report_session";
export const ASSESSMENT_OWNER_COOKIE = "psypher_assessment_owner";

export interface ReportSessionPayload {
  kind: "report";
  assessmentId: string;
  tier: string;
  iat: number;
  exp: number;
}

export interface AssessmentOwnerPayload {
  kind: "owner";
  assessmentId: string;
  iat: number;
  exp: number;
}

export type SessionPayload = ReportSessionPayload | AssessmentOwnerPayload;

let devEphemeralSecret: string | null = null;

function getSessionSecret(): string | null {
  const explicit = process.env.PSYPHER_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;

  // Derive deterministically from service role key if configured (avoids cross-instance drift when only Supabase secret is set)
  const roleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (roleKey && !roleKey.endsWith(".dummy")) {
    return crypto.createHash("sha256").update(`psypher-session:${roleKey}`).digest("hex");
  }

  // Production must fail closed if no secret is configured
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  // Local dev / unit-test fallback (process-local random secret)
  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return devEphemeralSecret;
}

function sign(encodedPayload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

export function createSignedToken<T extends SessionPayload>(
  payload: T,
  secretOverride?: string
): string | null {
  const secret = secretOverride || getSessionSecret();
  if (!secret) return null;

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = sign(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySignedToken<T extends SessionPayload>(
  token: string | null | undefined,
  expectedKind: T["kind"],
  secretOverride?: string
): T | null {
  if (!token || typeof token !== "string") return null;
  const secret = secretOverride || getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded, secret);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T;
    if (!parsed || parsed.kind !== expectedKind) return null;
    if (typeof parsed.assessmentId !== "string" || !parsed.assessmentId) return null;
    if (typeof parsed.exp !== "number" || Date.now() >= parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function cookieSecurityFlags() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
  };
}

export function setReportSessionCookie(
  res: NextResponse,
  assessmentId: string,
  tier: string,
  expiresAtIso?: string | null
): boolean {
  const now = Date.now();
  const maxTtlMs = 30 * 24 * 60 * 60 * 1000;
  const expiryMs = expiresAtIso
    ? Math.min(now + maxTtlMs, new Date(expiresAtIso).getTime())
    : now + maxTtlMs;

  if (!Number.isFinite(expiryMs) || expiryMs <= now) return false;

  const token = createSignedToken<ReportSessionPayload>({
    kind: "report",
    assessmentId,
    tier,
    iat: now,
    exp: expiryMs,
  });

  if (!token) {
    console.warn("[Psypher Session] Missing PSYPHER_SESSION_SECRET in production — cookie not set.");
    return false;
  }

  res.cookies.set(REPORT_SESSION_COOKIE, token, {
    ...cookieSecurityFlags(),
    maxAge: Math.max(1, Math.floor((expiryMs - now) / 1000)),
  });
  return true;
}

export function clearReportSessionCookie(res: NextResponse): void {
  res.cookies.set(REPORT_SESSION_COOKIE, "", {
    ...cookieSecurityFlags(),
    maxAge: 0,
  });
}

export function readReportSessionCookie(req: Request): ReportSessionPayload | null {
  const cookies = parseCookieHeader(req.headers.get("cookie"));
  return verifySignedToken<ReportSessionPayload>(cookies[REPORT_SESSION_COOKIE], "report");
}

export function setAssessmentOwnerCookie(res: NextResponse, assessmentId: string): boolean {
  const now = Date.now();
  const ttlMs = 24 * 60 * 60 * 1000;
  const token = createSignedToken<AssessmentOwnerPayload>({
    kind: "owner",
    assessmentId,
    iat: now,
    exp: now + ttlMs,
  });

  if (!token) {
    console.warn("[Psypher Session] Missing PSYPHER_SESSION_SECRET in production — owner cookie not set.");
    return false;
  }

  res.cookies.set(ASSESSMENT_OWNER_COOKIE, token, {
    ...cookieSecurityFlags(),
    maxAge: Math.floor(ttlMs / 1000),
  });
  return true;
}

export function readAssessmentOwnerCookie(req: Request): AssessmentOwnerPayload | null {
  const cookies = parseCookieHeader(req.headers.get("cookie"));
  return verifySignedToken<AssessmentOwnerPayload>(cookies[ASSESSMENT_OWNER_COOKIE], "owner");
}
