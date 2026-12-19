import { NextResponse } from "next/server";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { DEFAULT_PAID_TIER, resolvePricingTier } from "@/config/pricing";
import { sendDossierMagicLinkEmail } from "@/lib/email/resend";

/**
 * GET /api/checkout/verify?session_id=cs_...
 * Server-side Stripe Checkout session verification and idempotent fulfillment.
 * Never trusts client-supplied success flags or clearance codes.
 */
export async function GET(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`checkout-verify:ip:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many verification requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("session_id")?.trim();

    if (!sessionId || !sessionId.startsWith("cs_")) {
      return NextResponse.json(
        { error: "Valid Stripe checkout session_id required." },
        { status: 400 }
      );
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: "Payment verification is not configured in this environment." },
        { status: 503 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Database service is not configured in this environment." },
        { status: 503 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        {
          verified: false,
          paymentStatus: session.payment_status,
          error: "Payment has not been completed yet.",
        },
        { status: 402 }
      );
    }

    const assessmentId =
      session.client_reference_id || session.metadata?.assessmentId;
    if (!assessmentId) {
      return NextResponse.json(
        { error: "Checkout session is missing assessment reference." },
        { status: 422 }
      );
    }

    const resolvedTier =
      resolvePricingTier(session.metadata?.tier) ||
      resolvePricingTier(DEFAULT_PAID_TIER)!;
    const stripeEmail =
      session.customer_details?.email || session.customer_email || null;
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || null;

    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from("assessments")
      .select(
        "id, status, tier, clearance_code, access_token, expires_at, email_sent_at, stripe_email"
      )
      .eq("id", assessmentId)
      .single();

    if (fetchErr || !existing) {
      console.error("Verify Assessment Fetch Error:", fetchErr);
      return NextResponse.json(
        { error: "Assessment record not found for verified payment." },
        { status: 404 }
      );
    }

    const clearanceCode = existing.clearance_code || generateClearanceCode();
    const accessToken = existing.access_token || generateAccessToken();
    const expiresAt =
      existing.expires_at ||
      (() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return d.toISOString();
      })();

    const nowIso = new Date().toISOString();
    const updates: Record<string, string | null> = {
      status: "completed",
      tier: existing.tier && resolvePricingTier(existing.tier) ? resolvedTier.id : resolvedTier.id,
      clearance_code: clearanceCode,
      access_token: accessToken,
      expires_at: expiresAt,
      completed_at: nowIso,
    };

    if (stripeEmail) updates.stripe_email = stripeEmail;
    if (paymentIntentId) updates.stripe_payment_intent_id = paymentIntentId;

    const { error: updateErr } = await supabaseAdmin
      .from("assessments")
      .update(updates)
      .eq("id", assessmentId);

    if (updateErr) {
      console.error("Verify Assessment Update Error:", updateErr);
      return NextResponse.json(
        { error: "Failed to persist verified fulfillment." },
        { status: 500 }
      );
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") || url.origin;
    const reportUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;

    let emailSent = Boolean(existing.email_sent_at);
    if (stripeEmail && !existing.email_sent_at) {
      const mailRes = await sendDossierMagicLinkEmail({
        to: stripeEmail,
        reportUrl,
        clearanceCode,
        tierName: resolvedTier.name,
        expiresAt,
      });
      if (mailRes.sent) {
        emailSent = true;
        await supabaseAdmin
          .from("assessments")
          .update({ email_sent_at: new Date().toISOString() })
          .eq("id", assessmentId);
      }
    }

    return NextResponse.json({
      verified: true,
      assessmentId,
      tier: resolvedTier.id,
      tierName: resolvedTier.name,
      clearanceCode,
      accessToken,
      expiresAt,
      email: stripeEmail,
      emailSent,
      reportUrl: `/report?token=${encodeURIComponent(accessToken)}`,
    });
  } catch (err: unknown) {
    console.error("Checkout Verify Exception:", err);
    return NextResponse.json(
      { error: "Unable to verify payment session." },
      { status: 500 }
    );
  }
}
