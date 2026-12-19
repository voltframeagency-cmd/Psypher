import { NextResponse } from "next/server";
import { headers } from "next/headers";
import type Stripe from "stripe";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
  hashCredential,
} from "@/lib/security/keys";
import {
  DEFAULT_PAID_TIER,
  PricingProfileId,
  PRICING_PROFILES,
  resolvePricingTier,
} from "@/config/pricing";
import { sendDossierMagicLinkEmail } from "@/lib/email/resend";

async function fulfillPaidSession(
  session: Stripe.Checkout.Session,
  origin: string
): Promise<{ fulfilled: boolean; assessmentId?: string }> {
  if (session.payment_status !== "paid") {
    return { fulfilled: false };
  }

  const assessmentId =
    session.client_reference_id || session.metadata?.assessmentId;
  if (!assessmentId) {
    return { fulfilled: false };
  }

  const stripeEmail =
    session.customer_details?.email || session.customer_email || null;
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null;
  const profileId =
    session.metadata?.pricingProfile &&
    session.metadata.pricingProfile in PRICING_PROFILES
      ? (session.metadata.pricingProfile as PricingProfileId)
      : undefined;
  const resolvedTier =
    resolvePricingTier(session.metadata?.tier, profileId) ||
    resolvePricingTier(DEFAULT_PAID_TIER, profileId)!;

  const { data: existing } = await supabaseAdmin
    .from("assessments")
    .select("clearance_code, access_token, expires_at, email_sent_at")
    .eq("id", assessmentId)
    .maybeSingle();

  const clearanceCode = existing?.clearance_code || generateClearanceCode();
  const accessToken = existing?.access_token || generateAccessToken();
  const accessTokenHash = hashCredential(accessToken);
  const expiresAt =
    existing?.expires_at ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d.toISOString();
    })();

  const basePayload = {
    status: "completed",
    tier: resolvedTier.id,
    stripe_email: stripeEmail,
    stripe_payment_intent_id: paymentIntentId,
    clearance_code: clearanceCode,
    access_token: accessToken,
    expires_at: expiresAt,
    completed_at: new Date().toISOString(),
  };

  let updateRes = await supabaseAdmin
    .from("assessments")
    .update({ ...basePayload, access_token_hash: accessTokenHash })
    .eq("id", assessmentId);

  if (
    updateRes.error &&
    updateRes.error.message?.toLowerCase().includes("access_token_hash")
  ) {
    updateRes = await supabaseAdmin
      .from("assessments")
      .update(basePayload)
      .eq("id", assessmentId);
  }

  if (updateRes.error) {
    throw new Error(`Database update failed: ${updateRes.error.message}`);
  }

  if (stripeEmail && !existing?.email_sent_at) {
    const reportUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;
    const mailRes = await sendDossierMagicLinkEmail({
      to: stripeEmail,
      reportUrl,
      clearanceCode,
      tierName: resolvedTier.name,
      expiresAt,
    });
    if (mailRes.sent) {
      await supabaseAdmin
        .from("assessments")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", assessmentId);
    }
  }

  return { fulfilled: true, assessmentId };
}

export async function POST(req: Request) {
  if (!isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database service is not configured." },
      { status: 503 }
    );
  }

  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error(`Webhook Error: ${message}`);
    return new Response(`Webhook Error: ${message}`, { status: 400 });
  }

  // Persistent idempotency ledger check (gracefully skipped if table not yet migrated)
  let ledgerAvailable = false;
  const ledgerCheck = await supabaseAdmin
    .from("stripe_webhook_events")
    .select("event_id")
    .eq("event_id", event.id)
    .maybeSingle();

  if (!ledgerCheck.error) {
    ledgerAvailable = true;
    if (ledgerCheck.data) {
      return NextResponse.json({ received: true, duplicate: true });
    }
  }

  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    new URL(req.url).origin;

  let affectedAssessmentId: string | null = null;

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const result = await fulfillPaidSession(session, origin);
      affectedAssessmentId = result.assessmentId || null;
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const assessmentId =
        session.client_reference_id || session.metadata?.assessmentId;
      if (assessmentId) {
        affectedAssessmentId = assessmentId;
        await supabaseAdmin
          .from("assessments")
          .update({ status: "expired" })
          .eq("id", assessmentId)
          .eq("status", "pending");
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id || null;
      if (paymentIntentId) {
        await supabaseAdmin
          .from("assessments")
          .update({ revoked_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", paymentIntentId);
      }
    } else if (event.type === "charge.dispute.created") {
      const dispute = event.data.object as Stripe.Dispute;
      const paymentIntentId =
        typeof dispute.payment_intent === "string"
          ? dispute.payment_intent
          : dispute.payment_intent?.id || null;
      if (paymentIntentId) {
        await supabaseAdmin
          .from("assessments")
          .update({ revoked_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", paymentIntentId);
      }
    }

    if (ledgerAvailable) {
      await supabaseAdmin.from("stripe_webhook_events").insert({
        event_id: event.id,
        event_type: event.type,
        assessment_id: affectedAssessmentId,
        status: "processed",
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Webhook] Processing failed:", err);
    return new Response("Webhook processing failed", { status: 500 });
  }
}
