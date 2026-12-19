import crypto from "node:crypto";

/**
 * Psypher Security & Visual Identifier Utilities
 *
 * IMPORTANT: Clearance codes (e.g., VRTX-88) are branded VISUAL DISPLAY IDENTIFIERS ONLY
 * (~712 combinations — NOT security credentials and MUST NOT grant report access).
 * Access tokens are 256-bit cryptographically random bearer credentials.
 */

const PREFIXES = ["VRTX", "OXGN", "PLSE", "CYPH", "NODE", "ZROX", "VOID", "FLUX"];

/**
 * Generates a human-readable, branded report identifier for cosmetic UI display.
 * Never use this value for authentication or database lookup authorization.
 */
export function generateClearanceCode(): string {
  const prefix = PREFIXES[crypto.randomInt(0, PREFIXES.length)];
  const suffix = crypto.randomInt(10, 99); // 2-digit number (10-98)
  return `${prefix}-${suffix}`;
}

/**
 * Matches the cosmetic clearance code pattern (e.g., VRTX-88).
 */
export function isValidClearanceCode(code: string): boolean {
  const regex = /^[A-Z]{4}-\d{2}$/;
  return regex.test(code.trim().toUpperCase());
}

/**
 * Generates a high-entropy (256-bit) URL-safe bearer access token for authorized report retrieval.
 */
export function generateAccessToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Validates an access token format. Accepts either:
 * - 32–128 character URL-safe base64url tokens (256-bit CSPRNG output)
 * - Standard UUID v4 tokens (used when backfilling legacy rows in staged SQL migrations)
 */
export function isValidAccessToken(token: string): boolean {
  if (!token || typeof token !== "string") return false;
  const trimmed = token.trim();
  const base64UrlRegex = /^[A-Za-z0-9_-]{32,128}$/;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return base64UrlRegex.test(trimmed) || uuidRegex.test(trimmed);
}

/**
 * Generates a one-time high-entropy (256-bit) URL-safe recovery token.
 * Stored strictly as a SHA-256 hex digest in `public.recovery_tokens`.
 */
export function generateRecoveryToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Produces a full 64-char SHA-256 hex digest for credential storage and lookup.
 * Raw bearer tokens and recovery tokens should be matched via digest wherever migrated.
 */
export function hashCredential(value: string): string {
  return crypto.createHash("sha256").update(value.trim()).digest("hex");
}

/**
 * Produces a short non-reversible hash for safe rate-limit bucketing and logs.
 */
export function hashForBucket(value: string): string {
  return hashCredential(value).slice(0, 16);
}
