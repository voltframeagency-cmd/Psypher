import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSupabaseAdminConfigured,
  supabaseAdmin as defaultSupabaseAdmin,
} from "@/lib/supabase/admin";
import { hashCredential, isValidAccessToken } from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  clearReportSessionCookie,
  readReportSessionCookie,
} from "@/lib/security/session";
import { parseJsonWithLimit } from "@/lib/security/validation";

export interface PrivacyDeleteDeps {
  db: SupabaseClient;
  isDbReady: () => boolean;
}

export async function handlePrivacyDelete(
  req: Request,
  overrides?: Partial<PrivacyDeleteDeps>
): Promise<Response> {
  const deps: PrivacyDeleteDeps = {
    db: overrides?.db ?? defaultSupabaseAdmin,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
  };

  const ip = getClientIp(req);
  const limit = checkRateLimit(`privacy-delete:ip:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many deletion requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const sessionCookie = readReportSessionCookie(req);
    let assessmentId: string | null = sessionCookie?.assessmentId || null;

    if (!assessmentId) {
      const parsed = await parseJsonWithLimit<{ token?: string }>(req, 4096);
      if (!parsed.ok) {
        return NextResponse.json(
          { error: "Authorization session or valid access token required." },
          { status: 401 }
        );
      }

      const token = parsed.data.token?.trim();
      if (!token || !isValidAccessToken(token)) {
        return NextResponse.json(
          { error: "Invalid access token." },
          { status: 401 }
        );
      }

      if (!deps.isDbReady()) {
        return NextResponse.json(
          { error: "Database service is not configured in this environment." },
          { status: 503 }
        );
      }

      const { data, error: lookupErr } = await deps.db
        .from("assessments")
        .select("id")
        .eq("access_token_hash", hashCredential(token))
        .maybeSingle();

      if (lookupErr) {
        return NextResponse.json(
          { error: "Failed to verify deletion token." },
          { status: 500 }
        );
      }

      assessmentId = data?.id || null;
    }

    if (!assessmentId) {
      return NextResponse.json(
        { error: "No matching record found for deletion." },
        { status: 404 }
      );
    }

    if (!deps.isDbReady()) {
      return NextResponse.json(
        { error: "Database service is not configured in this environment." },
        { status: 503 }
      );
    }

    const nowIso = new Date().toISOString();
    const { error } = await deps.db
      .from("assessments")
      .update({
        deleted_at: nowIso,
        revoked_at: nowIso,
        access_token: null,
        access_token_hash: null,
      })
      .eq("id", assessmentId);

    if (error) {
      console.error("[PrivacyDelete] Failed:", error.code || "db_error");
      return NextResponse.json(
        { error: "Failed to process deletion request." },
        { status: 500 }
      );
    }

    const res = NextResponse.json({
      deleted: true,
      assessmentId,
      processedAt: nowIso,
    });
    clearReportSessionCookie(res);
    return res;
  } catch (err) {
    console.error(
      "[PrivacyDelete] Exception:",
      err instanceof Error ? err.message : "unknown_error"
    );
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
