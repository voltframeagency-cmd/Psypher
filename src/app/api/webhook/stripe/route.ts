import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
} from "@/lib/security/keys";
import { DEFAULT_PAID_TIER, resolvePricingTier } from "@/config/pricing";
import { sendDossierMagicLinkEmail } from "@/lib/email/resend";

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

  let event;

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

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    if (session.payment_status !== "paid") {
      console.warn(
        `[Webhook] Skipping unpaid session ${session.id} (status=${session.payment_status})`
      );
      return NextResponse.json({ received: true, fulfilled: false });
    }

    const assessmentId =
      session.client_reference_id || session.metadata?.assessmentId;
    const stripeEmail =
      session.customer_details?.email || session.customer_email || null;
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || null;
    const resolvedTier =
      resolvePricingTier(session.metadata?.tier) ||
      resolvePricingTier(DEFAULT_PAID_TIER)!;

    if (assessmentId) {
      // Idempotently fetch existing identifiers so retries never rotate live tokens
      const { data: existing } = await supabaseAdmin
        .from("assessments")
        .select("clearance_code, access_token, expires_at, email_sent_at")
        .eq("id", assessmentId)
        .maybeSingle();

      const clearanceCode = existing?.clearance_code || generateClearanceCode();
      const accessToken = existing?.access_token || generateAccessToken();
      const expiresAt =
        existing?.expires_at ||
        (() => {
          const d = new Date();
          d.setDate(d.getDate() + 30);
          return d.toISOString();
        })();

      const { error } = await supabaseAdmin
        .from("assessments")
        .update({
          status: "completed",
          tier: resolvedTier.id,
          stripe_email: stripeEmail,
          stripe_payment_intent_id: paymentIntentId,
          clearance_code: clearanceCode,
          access_token: accessToken,
          expires_at: expiresAt,
          completed_at: new Date().toISOString(),
        })
        .eq("id", assessmentId);

      if (error) {
        console.error("Supabase Update Error (Webhook):", error);
        return new Response("Database Update Failed", { status: 500 });
      }

      if (stripeEmail && !existing?.email_sent_at) {
        const origin =
          process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
          new URL(req.url).origin;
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

      console.log(
        `[DOSSIER FULFILLED] ID: ${assessmentId} | TIER: ${resolvedTier.id} | REF: ${clearanceCode}`
      );
    }
  }

  return NextResponse.json({ received: true });
}
