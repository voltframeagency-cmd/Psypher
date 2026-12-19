import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import {
  generateAccessToken,
  generateClearanceCode,
  hashForBucket,
  isValidAccessToken,
  isValidClearanceCode,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

const WINDOW_MS = 15 * 60 * 1000;

/**
 * Access Portal: POST /api/unlock
 *
 * Security Model (Dimension 4):
 * - Human-readable clearance codes (e.g., VRTX-88) are VISUAL IDENTIFIERS ONLY (~712 combos).
 *   They are explicitly rejected as standalone access credentials (HTTP 403).
 * - Authorized lookup accepts only:
 *     1. High-entropy access_token (256-bit base64url or migrated UUID)
 *     2. Stripe Payment Intent ID (pi_...)
 *     3. Stripe Checkout Session ID (cs_..., verified server-side against Stripe)
 * - Rate-limited per IP and per key hash.
 */
export async function POST(req: Request) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`unlock:ip:${ip}`, 10, WINDOW_MS);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many unlock attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as { key?: string };
    const trimmed = body?.key?.trim();

    if (!trimmed) {
      return NextResponse.json(
        { error: "Access token or Stripe receipt ID required." },
        { status: 400 }
      );
    }

    const keyLimit = checkRateLimit(
      `unlock:key:${hashForBucket(trimmed)}`,
      5,
      WINDOW_MS
    );
    if (!keyLimit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts for this credential. Please wait." },
        { status: 429, headers: { "Retry-After": String(keyLimit.retryAfterSec) } }
      );
    }

    // Explicitly refuse human-readable clearance codes as credentials
    if (isValidClearanceCode(trimmed)) {
      return NextResponse.json(
        {
          error:
            "Clearance codes (e.g. VRTX-88) are visual report identifiers only. Enter your private magic-link access token or Stripe receipt ID (pi_...), or request a fresh link at /restore.",
        },
        { status: 403 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Report access service is not configured in this environment." },
        { status: 503 }
      );
    }

    let assessment: {
      id: string;
      status: string;
      tier: string | null;
      clearance_code: string | null;
      access_token: string | null;
      expires_at: string | null;
    } | null = null;

    if (trimmed.startsWith("cs_")) {
      if (!isStripeConfigured()) {
        return NextResponse.json(
          { error: "Stripe verification is not configured in this environment." },
          { status: 503 }
        );
      }
      const session = await stripe.checkout.sessions.retrieve(trimmed);
      if (session.payment_status !== "paid") {
        return NextResponse.json(
          { error: "Payment for this checkout session is not completed." },
          { status: 403 }
        );
      }
      const assessmentId =
        session.client_reference_id || session.metadata?.assessmentId;
      if (!assessmentId) {
        return NextResponse.json(
          { error: "Session is missing an assessment reference." },
          { status: 404 }
        );
      }
      const { data } = await supabaseAdmin
        .from("assessments")
        .select("id, status, tier, clearance_code, access_token, expires_at")
        .eq("id", assessmentId)
        .maybeSingle();
      assessment = data;
    } else if (trimmed.startsWith("pi_")) {
      const { data } = await supabaseAdmin
        .from("assessments")
        .select("id, status, tier, clearance_code, access_token, expires_at")
        .eq("stripe_payment_intent_id", trimmed)
        .maybeSingle();
      assessment = data;
    } else if (isValidAccessToken(trimmed)) {
      const { data } = await supabaseAdmin
        .from("assessments")
        .select("id, status, tier, clearance_code, access_token, expires_at")
        .eq("access_token", trimmed)
        .maybeSingle();
      assessment = data;
    } else {
      return NextResponse.json(
        {
          error:
            "Invalid credential format. Provide your magic-link access token or Stripe receipt ID (pi_...).",
        },
        { status: 400 }
      );
    }

    if (!assessment) {
      return NextResponse.json(
        { error: "Invalid credentials. Access denied." },
        { status: 404 }
      );
    }

    if (assessment.status !== "completed") {
      return NextResponse.json(
        { error: "Dossier processing is still in progress." },
        { status: 403 }
      );
    }

    if (
      assessment.expires_at &&
      new Date(assessment.expires_at).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "This access window has expired. Request restoration at /restore." },
        { status: 403 }
      );
    }

    let accessToken = assessment.access_token;
    const clearanceCode = assessment.clearance_code || generateClearanceCode();
    if (!accessToken) {
      accessToken = generateAccessToken();
      await supabaseAdmin
        .from("assessments")
        .update({ access_token: accessToken, clearance_code: clearanceCode })
        .eq("id", assessment.id);
    }

    return NextResponse.json({
      url: `/report?token=${encodeURIComponent(accessToken)}`,
      clearanceCode,
      tier: assessment.tier || "dossier",
    });
  } catch (err: unknown) {
    console.error("Unlock Portal Exception:", err);
    return NextResponse.json(
      { error: "Internal System Failure." },
      { status: 500 }
    );
  }
}
