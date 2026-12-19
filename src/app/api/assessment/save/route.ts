import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { DEFAULT_PAID_TIER, resolvePricingTier } from "@/config/pricing";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { generateAccessToken, hashCredential } from "@/lib/security/keys";
import { setAssessmentOwnerCookie } from "@/lib/security/session";
import {
  parseJsonWithLimit,
  validateAssessmentAnswers,
} from "@/lib/security/validation";

/**
 * API: POST /api/assessment/save
 * Pre-saves the assessment payload to obtain a persistent assessment ID before Stripe checkout.
 * Issues an HttpOnly signed ownership cookie so checkout can verify assessment ownership.
 */
export async function POST(req: Request) {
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

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Database service is not configured in this environment." },
        { status: 503 }
      );
    }

    const resolvedTier =
      resolvePricingTier(parsed.data.tier)?.id || DEFAULT_PAID_TIER;
    const ownerToken = generateAccessToken();
    const ownerTokenHash = hashCredential(ownerToken);

    let insertRes = await supabaseAdmin
      .from("assessments")
      .insert({
        tier: resolvedTier,
        raw_answers: answerCheck.sanitized,
        status: "pending",
        owner_token_hash: ownerTokenHash,
      })
      .select("id")
      .single();

    // Graceful fallback if 20261219 migration has not been applied yet
    if (
      insertRes.error &&
      insertRes.error.message?.toLowerCase().includes("owner_token_hash")
    ) {
      insertRes = await supabaseAdmin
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
      console.error("Save Assessment Error:", insertRes.error);
      return NextResponse.json(
        { error: "Failed to initialize assessment." },
        { status: 500 }
      );
    }

    const res = NextResponse.json({ id: insertRes.data.id, tier: resolvedTier });
    setAssessmentOwnerCookie(res, insertRes.data.id);
    return res;
  } catch (err) {
    console.error("Save Assessment Exception:", err);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
