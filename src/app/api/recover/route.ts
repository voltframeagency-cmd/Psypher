import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
  hashForBucket,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { sendDossierMagicLinkEmail } from "@/lib/email/resend";
import { resolvePricingTier } from "@/config/pricing";

const GENERIC_MESSAGE =
  "If a completed dossier matches that email, a private access link has been sent.";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * API: POST /api/recover
 * Purpose: Sends a private high-entropy magic link to the Stripe receipt email.
 * Always returns an identical message to prevent account enumeration.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`recover:ip:${ip}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many recovery requests. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as { email?: string };
    const email = body?.email?.trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const emailLimit = checkRateLimit(
      `recover:email:${hashForBucket(email)}`,
      3,
      15 * 60 * 1000
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { message: GENERIC_MESSAGE },
        { status: 200 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Recovery service is not configured in this environment." },
        { status: 503 }
      );
    }

    const { data: assessments, error } = await supabaseAdmin
      .from("assessments")
      .select("id, tier, clearance_code, access_token, expires_at, status")
      .ilike("stripe_email", email)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(1);

    if (error || !assessments || assessments.length === 0) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const assessment = assessments[0];
    let accessToken = assessment.access_token;
    const clearanceCode = assessment.clearance_code || generateClearanceCode();

    if (!accessToken) {
      accessToken = generateAccessToken();
      await supabaseAdmin
        .from("assessments")
        .update({ access_token: accessToken, clearance_code: clearanceCode })
        .eq("id", assessment.id);
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
      new URL(req.url).origin;
    const recoveryUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;
    const tierName =
      resolvePricingTier(assessment.tier)?.name ||
      "Personal Intelligence Dossier";

    const mailRes = await sendDossierMagicLinkEmail({
      to: email,
      reportUrl: recoveryUrl,
      clearanceCode,
      tierName,
      expiresAt: assessment.expires_at,
    });

    if (mailRes.sent) {
      await supabaseAdmin
        .from("assessments")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", assessment.id);
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Recovery error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
