/**
 * Psypher API Request & Payload Validation Utilities
 * Prevents oversized payloads, malformed scoring keys, and unsafe inputs.
 */

export const DEFAULT_MAX_BODY_BYTES = 65_536; // 64 KB
export const MAX_TEXT_SAMPLE_CHARS = 20_000;
export const MAX_ANSWER_ENTRIES = 220;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ParseJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 400 | 413; error: string };

export async function parseJsonWithLimit<T>(
  req: Request,
  maxBytes: number = DEFAULT_MAX_BODY_BYTES
): Promise<ParseJsonResult<T>> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `Request payload exceeds maximum allowed size (${maxBytes} bytes).`,
      };
    }
  }

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  if (Buffer.byteLength(raw, "utf8") > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: `Request payload exceeds maximum allowed size (${maxBytes} bytes).`,
    };
  }

  if (!raw.trim()) {
    return { ok: false, status: 400, error: "Request body is empty." };
  }

  try {
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "JSON body must be an object." };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }
}

export function isValidEmail(email: string | null | undefined): boolean {
  if (!email || typeof email !== "string") return false;
  const trimmed = email.trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function sanitizeTextSample(sample: unknown): string {
  if (typeof sample === "string") {
    return sample.slice(0, MAX_TEXT_SAMPLE_CHARS);
  }
  return "";
}

export interface ValidationOutcome {
  valid: boolean;
  error?: string;
  sanitized?: Record<string, number>;
}

const VALID_SCENARIO_KEY = /^(?:[1-5][A-C]|opt_[1-3]|opt_[A-C]|[1-3])$/;

/**
 * Validates assessment answers map:
 * - Item keys 1..200 with numeric Likert values 1..5
 * - Or scenario allocation keys (e.g. "1A", "opt_1") with finite percentages 0..100
 */
export function validateAssessmentAnswers(answers: unknown): ValidationOutcome {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return { valid: false, error: "Assessment answers must be a key-value object." };
  }

  const entries = Object.entries(answers as Record<string, unknown>);
  if (entries.length === 0) {
    return { valid: false, error: "Assessment answers cannot be empty." };
  }
  if (entries.length > MAX_ANSWER_ENTRIES) {
    return { valid: false, error: `Too many answer entries (max ${MAX_ANSWER_ENTRIES}).` };
  }

  const sanitized: Record<string, number> = {};

  for (const [key, value] of entries) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return { valid: false, error: `Invalid numeric value for key "${key}".` };
    }

    if (/^\d+$/.test(key)) {
      const id = Number(key);
      if (id < 1 || id > 200) {
        return { valid: false, error: `Question ID out of supported range: ${id}.` };
      }
      if (value < 1 || value > 5) {
        return { valid: false, error: `Likert response for Q${id} must be between 1 and 5.` };
      }
      sanitized[key] = value;
      continue;
    }

    if (VALID_SCENARIO_KEY.test(key)) {
      if (value < 0 || value > 100) {
        return { valid: false, error: `Scenario allocation for "${key}" must be between 0 and 100.` };
      }
      sanitized[key] = value;
      continue;
    }

    return { valid: false, error: `Unsupported answer key "${key}".` };
  }

  return { valid: true, sanitized };
}

export function isValidUuid(value: string | null | undefined): boolean {
  if (!value || typeof value !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
}
