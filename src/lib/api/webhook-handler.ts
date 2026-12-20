import { NextResponse } from "next/server";
import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isStripeConfigured, stripe as defaultStripe } from "@/lib/stripe/client";
import {
  isSupabaseAdminConfigured,
  supabaseAdmin as defaultSupabaseAdmin,
} from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
  hashCredential,
  hashForBucket,
} from "@/lib/security/keys";
import {
  DEFAULT_PAID_TIER,
  PricingProfileId,
  PRICING_PROFILES,
  resolvePricingTier,
} from "@/config/pricing";
import { sendDossierMagicLinkEmail as defaultSendEmail } from "@/lib/email/resend";

export interface WebhookDeps {
  stripeClient: Pick<Stripe, "webhooks">;
  db: SupabaseClient;
  sendEmail: typeof defaultSendEmail;
  getSignature: () => Promise<string | null>;
  isStripeReady: () => boolean;
  isDbReady: () => boolean;
  webhookSecret?: string;
  appOrigin?: string;
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  if (err.code === "42P01") return true;
  const msg = (err.message || "").toLowerCase();
  return msg.includes("does not exist") && msg.includes("stripe_webhook_events");
}

function isUniqueViolation(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  if (err.code === "23505") return true;
  return (err.message || "").toLowerCase().includes("duplicate key");
}

async function isPaymentIntentPriorRevoked(
  db: SupabaseClient,
  ledgerAvailable: boolean,
  paymentIntentId: string | null
): Promise<boolean> {
  if (!ledgerAvailable || !paymentIntentId) return false;
  const piKey = `pi_revoked:${hashForBucket(paymentIntentId).slice(0, 32)}`;
  const check = await db
    .from("stripe_webhook_events")
    .select("event_id")
    .eq("event_id", piKey)
    .maybeSingle();
  if (check.error) {
    throw new Error(`Ledger revocation check failed: ${check.error.message}`);
  }
  return Boolean(check.data);
}

async function recordPaymentIntentRevocationMarker(
  db: SupabaseClient,
  ledgerAvailable: boolean,
  paymentIntentId: string,
  eventType: string,
  assessmentId: string | null
): Promise<void> {
  if (!ledgerAvailable) return;
  const piKey = `pi_revoked:${hashForBucket(paymentIntentId).slice(0, 32)}`;
  const insertRes = await db.from("stripe_webhook_events").insert({
    event_id: piKey,
    event_type: `revocation_marker:${eventType}`,
    assessment_id: assessmentId,
    status: "revoked_marker",
  });
  if (insertRes.error && !isUniqueViolation(insertRes.error)) {
    throw new Error(
      `Failed to record revocation marker: ${insertRes.error.message}`
    );
  }
}

async function fulfillPaidSession(
  deps: WebhookDeps,
  session: Stripe.Checkout.Session,
  origin: string,
  ledgerAvailable: boolean
): Promise<{
  fulfilled: boolean;
  ignoredRevoked?: boolean;
  assessmentId?: string;
}> {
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

  const existingRes = await deps.db
    .from("assessments")
    .select(
      "clearance_code, access_token, expires_at, email_sent_at, revoked_at, deleted_at, status"
    )
    .eq("id", assessmentId)
    .maybeSingle();

  if (existingRes.error) {
    throw new Error(`Database read failed: ${existingRes.error.message}`);
  }

  const existing = existingRes.data;

  // Never restore revoked or deleted access on delayed/replayed payment events.
  if (existing?.revoked_at || existing?.deleted_at) {
    return { fulfilled: false, ignoredRevoked: true, assessmentId };
  }

  const priorPiRevoked = await isPaymentIntentPriorRevoked(
    deps.db,
    ledgerAvailable,
    paymentIntentId
  );

  const clearanceCode = existing?.clearance_code || generateClearanceCode();
  const accessToken = existing?.access_token || generateAccessToken();
  const accessTokenHash = hashCredential(accessToken);
  const nowIso = new Date().toISOString();
  const expiresAt =
    existing?.expires_at ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d.toISOString();
    })();

  const basePayload: Record<string, string | null> = {
    status: "completed",
    tier: resolvedTier.id,
    clearance_code: clearanceCode,
    access_token: accessToken,
    expires_at: expiresAt,
    completed_at: nowIso,
  };
  if (stripeEmail) basePayload.stripe_email = stripeEmail;
  if (paymentIntentId) basePayload.stripe_payment_intent_id = paymentIntentId;
  if (priorPiRevoked) {
    basePayload.revoked_at = nowIso;
  }

  let updateRes = await deps.db
    .from("assessments")
    .update({ ...basePayload, access_token_hash: accessTokenHash })
    .eq("id", assessmentId);

  if (
    updateRes.error &&
    updateRes.error.message?.toLowerCase().includes("access_token_hash")
  ) {
    updateRes = await deps.db
      .from("assessments")
      .update(basePayload)
      .eq("id", assessmentId);
  }

  if (updateRes.error) {
    throw new Error(`Database update failed: ${updateRes.error.message}`);
  }

  if (priorPiRevoked) {
    return { fulfilled: false, ignoredRevoked: true, assessmentId };
  }

  if (stripeEmail && !existing?.email_sent_at) {
    const reportUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;
    const mailRes = await deps.sendEmail({
      to: stripeEmail,
      reportUrl,
      clearanceCode,
      tierName: resolvedTier.name,
      expiresAt,
    });
    if (mailRes.sent) {
      const emailMark = await deps.db
        .from("assessments")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", assessmentId);
      if (emailMark.error) {
        // Paid entitlement stays persisted; log without PII so recovery/retry still works.
        console.warn(
          "[Webhook] email_sent_at marker update failed:",
          emailMark.error.code || "db_error"
        );
      }
    } else {
      console.warn(
        `[Webhook] Magic-link email deferred for assessment ref=${hashForBucket(assessmentId).slice(0, 12)}`
      );
    }
  }

  return { fulfilled: true, assessmentId };
}

export async function handleStripeWebhook(
  req: Request,
  overrides?: Partial<WebhookDeps>
): Promise<Response> {
  const deps: WebhookDeps = {
    stripeClient: overrides?.stripeClient ?? defaultStripe,
    db: overrides?.db ?? defaultSupabaseAdmin,
    sendEmail: overrides?.sendEmail ?? defaultSendEmail,
    getSignature:
      overrides?.getSignature ??
      (async () => req.headers.get("stripe-signature")),
    isStripeReady: overrides?.isStripeReady ?? isStripeConfigured,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
    webhookSecret:
      overrides?.webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET,
    appOrigin: overrides?.appOrigin ?? process.env.NEXT_PUBLIC_APP_URL,
  };

  if (!deps.isStripeReady() || !deps.webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  if (!deps.isDbReady()) {
    return NextResponse.json(
      { error: "Database service is not configured." },
      { status: 503 }
    );
  }

  const body = await req.text();
  const signature = await deps.getSignature();

  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = deps.stripeClient.webhooks.constructEvent(
      body,
      signature,
      deps.webhookSecret
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error(`[Webhook] Signature verification failed: ${message}`);
    return new Response(`Webhook Error: ${message}`, { status: 400 });
  }

  // Persistent idempotency ledger check:
  // Only Postgres 42P01 (unmigrated table) is tolerated; all other DB errors MUST return 500.
  let ledgerAvailable = false;
  const ledgerCheck = await deps.db
    .from("stripe_webhook_events")
    .select("event_id")
    .eq("event_id", event.id)
    .maybeSingle();

  if (ledgerCheck.error) {
    if (!isMissingTableError(ledgerCheck.error)) {
      console.error(
        "[Webhook] Ledger lookup failed:",
        ledgerCheck.error.code || "db_error"
      );
      return NextResponse.json(
        { error: "Webhook ledger unavailable; please retry." },
        { status: 500 }
      );
    }
  } else {
    ledgerAvailable = true;
    if (ledgerCheck.data) {
      return NextResponse.json({ received: true, duplicate: true });
    }
  }

  const origin =
    deps.appOrigin?.replace(/\/+$/, "") || new URL(req.url).origin;

  let affectedAssessmentId: string | null = null;
  let ledgerStatus = "processed";

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const result = await fulfillPaidSession(
        deps,
        session,
        origin,
        ledgerAvailable
      );
      affectedAssessmentId = result.assessmentId || null;
      if (result.ignoredRevoked) {
        ledgerStatus = "ignored_revoked";
      }
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const assessmentId =
        session.client_reference_id || session.metadata?.assessmentId;
      if (assessmentId) {
        affectedAssessmentId = assessmentId;
        const expireRes = await deps.db
          .from("assessments")
          .update({ status: "expired" })
          .eq("id", assessmentId)
          .eq("status", "pending");
        if (expireRes.error) {
          throw new Error(
            `Checkout expiration update failed: ${expireRes.error.message}`
          );
        }
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id || null;
      if (paymentIntentId) {
        await recordPaymentIntentRevocationMarker(
          deps.db,
          ledgerAvailable,
          paymentIntentId,
          event.type,
          affectedAssessmentId
        );
        const revokeRes = await deps.db
          .from("assessments")
          .update({ revoked_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", paymentIntentId);
        if (revokeRes.error) {
          throw new Error(
            `Refund revocation update failed: ${revokeRes.error.message}`
          );
        }
      }
    } else if (event.type === "charge.dispute.created") {
      const dispute = event.data.object as Stripe.Dispute;
      const paymentIntentId =
        typeof dispute.payment_intent === "string"
          ? dispute.payment_intent
          : dispute.payment_intent?.id || null;
      if (paymentIntentId) {
        await recordPaymentIntentRevocationMarker(
          deps.db,
          ledgerAvailable,
          paymentIntentId,
          event.type,
          affectedAssessmentId
        );
        const disputeRes = await deps.db
          .from("assessments")
          .update({ revoked_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", paymentIntentId);
        if (disputeRes.error) {
          throw new Error(
            `Dispute revocation update failed: ${disputeRes.error.message}`
          );
        }
      }
    }

    if (ledgerAvailable) {
      const insertRes = await deps.db.from("stripe_webhook_events").insert({
        event_id: event.id,
        event_type: event.type,
        assessment_id: affectedAssessmentId,
        status: ledgerStatus,
      });
      if (insertRes.error) {
        if (isUniqueViolation(insertRes.error)) {
          return NextResponse.json({ received: true, duplicate: true });
        }
        throw new Error(
          `Webhook ledger insert failed: ${insertRes.error.message}`
        );
      }
    }

    return NextResponse.json({
      received: true,
      ...(ledgerStatus === "ignored_revoked" ? { ignoredRevoked: true } : {}),
    });
  } catch (err) {
    console.error(
      "[Webhook] Processing failed:",
      err instanceof Error ? err.message : "unknown_error"
    );
    return new Response("Webhook processing failed", { status: 500 });
  }
}
