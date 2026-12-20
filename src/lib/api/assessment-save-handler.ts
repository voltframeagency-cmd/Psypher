import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSupabaseAdminConfigured,
  supabaseAdmin as defaultSupabaseAdmin,
} from "@/lib/supabase/admin";
import { DEFAULT_PAID_TIER, resolvePricingTier } from "@/config/pricing";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { generateAccessToken, hashCredential } from "@/lib/security/keys";
import { setAssessmentOwnerCookie } from "@/lib/security/session";
import {
  parseJsonWithLimit,
  validateAssessmentAnswers,
} from "@/lib/security/validation";

export interface AssessmentSaveDeps {
  db: SupabaseClient;
  isDbReady: () => boolean;
}

export async function handleAssessmentSave(
  req: Request,
  overrides?: Partial<AssessmentSaveDeps>
): Promise<Response> {
  const deps: AssessmentSaveDeps = {
    db: overrides?.db ?? defaultSupabaseAdmin,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
  };

  const ip = getClientIp(req);
  const limit = checkRateLimit(`save:ip:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many save requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const parsed = await parseJsonWithLimit<{
      answers?: unknown;
      tier?: string;
    }>(req);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    const answerCheck = validateAssessmentAnswers(parsed.data.answers);
    if (!answerCheck.valid || !answerCheck.sanitized) {
      return NextResponse.json(
        { error: answerCheck.error || "Invalid assessment answers." },
        { status: 400 }
      );
    }

    if (!deps.isDbReady()) {
      return NextResponse.json(
        { error: "Database service is not configured in this environment." },
        { status: 503 }
      );
    }

    const resolvedTier =
      resolvePricingTier(parsed.data.tier)?.id || DEFAULT_PAID_TIER;
    const ownerToken = generateAccessToken();
    const ownerTokenHash = hashCredential(ownerToken);

    let insertRes = await deps.db
      .from("assessments")
      .insert({
        tier: resolvedTier,
        raw_answers: answerCheck.sanitized,
        status: "pending",
        owner_token_hash: ownerTokenHash,
      })
      .select("id")
      .single();

    if (
      insertRes.error &&
      insertRes.error.message?.toLowerCase().includes("owner_token_hash")
    ) {
      insertRes = await deps.db
        .from("assessments")
        .insert({
          tier: resolvedTier,
          raw_answers: answerCheck.sanitized,
          status: "pending",
        })
        .select("id")
        .single();
    }

    if (insertRes.error || !insertRes.data) {
      console.error("[AssessmentSave] Failed:", insertRes.error?.code || "db_error");
      return NextResponse.json(
        { error: "Failed to initialize assessment." },
        { status: 500 }
      );
    }

    const res = NextResponse.json({ id: insertRes.data.id, tier: resolvedTier });
    setAssessmentOwnerCookie(res, insertRes.data.id);
    return res;
  } catch (err) {
    console.error(
      "[AssessmentSave] Exception:",
      err instanceof Error ? err.message : "unknown_error"
    );
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
