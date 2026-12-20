import { NextResponse } from "next/server";
import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isStripeConfigured, stripe as defaultStripe } from "@/lib/stripe/client";
import {
  isSupabaseAdminConfigured,
  supabaseAdmin as defaultSupabaseAdmin,
} from "@/lib/supabase/admin";
import {
  DEFAULT_PAID_TIER,
  PricingProfileId,
  PRICING_PROFILES,
  getActivePricingProfileId,
  resolvePricingTier,
} from "@/config/pricing";
import {
  generateAccessToken,
  generateClearanceCode,
  hashCredential,
  hashForBucket,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  readAssessmentOwnerCookie,
  setReportSessionCookie,
} from "@/lib/security/session";
import { isValidEmail, parseJsonWithLimit } from "@/lib/security/validation";
import { sendDossierMagicLinkEmail as defaultSendEmail } from "@/lib/email/resend";

export interface CheckoutDeps {
  stripeClient: Pick<Stripe, "checkout">;
  db: SupabaseClient;
  sendEmail: typeof defaultSendEmail;
  isStripeReady: () => boolean;
  isDbReady: () => boolean;
  appOrigin?: string;
}

export async function handleCheckoutCreate(
  req: Request,
  overrides?: Partial<CheckoutDeps>
): Promise<Response> {
  const deps: CheckoutDeps = {
    stripeClient: overrides?.stripeClient ?? defaultStripe,
    db: overrides?.db ?? defaultSupabaseAdmin,
    sendEmail: overrides?.sendEmail ?? defaultSendEmail,
    isStripeReady: overrides?.isStripeReady ?? isStripeConfigured,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
    appOrigin: overrides?.appOrigin ?? process.env.NEXT_PUBLIC_APP_URL,
  };

  const ip = getClientIp(req);
  const limit = checkRateLimit(`checkout:ip:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait before retrying." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const parsed = await parseJsonWithLimit<{
      assessmentId?: string;
      tier?: string;
      email?: string;
    }>(req, 8192);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    const assessmentId = parsed.data.assessmentId?.trim();
    const pricingProfile = getActivePricingProfileId();
    const resolvedTier = resolvePricingTier(parsed.data.tier, pricingProfile);
    const email = parsed.data.email?.trim();

    if (!assessmentId || !resolvedTier) {
      return NextResponse.json(
        { error: "Missing assessmentId or valid pricing tier." },
        { status: 400 }
      );
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address for magic-link delivery." },
        { status: 400 }
      );
    }

    const ownerCookie = readAssessmentOwnerCookie(req);
    if (ownerCookie && ownerCookie.assessmentId !== assessmentId) {
      return NextResponse.json(
        { error: "Assessment ownership verification failed." },
        { status: 403 }
      );
    }

    if (!deps.isStripeReady()) {
      return NextResponse.json(
        { error: "Payment processor is not configured in this environment." },
        { status: 503 }
      );
    }

    if (deps.isDbReady()) {
      const { data: row, error: fetchErr } = await deps.db
        .from("assessments")
        .select("id, status, deleted_at")
        .eq("id", assessmentId)
        .maybeSingle();

      if (fetchErr) {
        console.error("[Checkout] DB check failed:", fetchErr.code || "db_error");
        return NextResponse.json(
          { error: "Unable to validate assessment status." },
          { status: 500 }
        );
      }

      if (row && row.deleted_at) {
        return NextResponse.json(
          { error: "This assessment is no longer available for purchase." },
          { status: 410 }
        );
      }
    }

    const origin =
      deps.appOrigin?.replace(/\/+$/, "") || new URL(req.url).origin;

    const session = await deps.stripeClient.checkout.sessions.create({
      payment_method_types: ["card"],
      ...(email ? { customer_email: email } : {}),
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Psypher — ${resolvedTier.name}`,
              description: resolvedTier.description,
            },
            unit_amount: resolvedTier.unitAmountCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/checkout?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?assessmentId=${encodeURIComponent(assessmentId)}&tier=${encodeURIComponent(resolvedTier.id)}&canceled=true`,
      client_reference_id: assessmentId,
      metadata: {
        assessmentId,
        tier: resolvedTier.id,
        pricingProfile,
      },
    });

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      tier: resolvedTier.id,
      pricingProfile,
      unitAmountCents: resolvedTier.unitAmountCents,
    });
  } catch (err: unknown) {
    console.error(
      "[Checkout] Exception:",
      err instanceof Error ? err.message : "unknown_error"
    );
    return NextResponse.json(
      { error: "Unable to initialize payment session." },
      { status: 500 }
    );
  }
}

export async function handleCheckoutVerify(
  req: Request,
  overrides?: Partial<CheckoutDeps>
): Promise<Response> {
  const deps: CheckoutDeps = {
    stripeClient: overrides?.stripeClient ?? defaultStripe,
    db: overrides?.db ?? defaultSupabaseAdmin,
    sendEmail: overrides?.sendEmail ?? defaultSendEmail,
    isStripeReady: overrides?.isStripeReady ?? isStripeConfigured,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
    appOrigin: overrides?.appOrigin ?? process.env.NEXT_PUBLIC_APP_URL,
  };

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

    if (!deps.isStripeReady()) {
      return NextResponse.json(
        { error: "Payment verification is not configured in this environment." },
        { status: 503 }
      );
    }

    if (!deps.isDbReady()) {
      return NextResponse.json(
        { error: "Database service is not configured in this environment." },
        { status: 503 }
      );
    }

    const session = await deps.stripeClient.checkout.sessions.retrieve(sessionId);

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

    const profileId =
      session.metadata?.pricingProfile &&
      session.metadata.pricingProfile in PRICING_PROFILES
        ? (session.metadata.pricingProfile as PricingProfileId)
        : undefined;

    const resolvedTier =
      resolvePricingTier(session.metadata?.tier, profileId) ||
      resolvePricingTier(DEFAULT_PAID_TIER, profileId)!;
    const stripeEmail =
      session.customer_details?.email || session.customer_email || null;
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || null;

    const { data: existing, error: fetchErr } = await deps.db
      .from("assessments")
      .select(
        "id, status, tier, clearance_code, access_token, expires_at, email_sent_at, stripe_email, revoked_at, deleted_at"
      )
      .eq("id", assessmentId)
      .single();

    if (fetchErr || !existing) {
      console.error("[CheckoutVerify] Fetch failed:", fetchErr?.code || "not_found");
      return NextResponse.json(
        { error: "Assessment record not found for verified payment." },
        { status: 404 }
      );
    }

    if (existing.revoked_at || existing.deleted_at) {
      return NextResponse.json(
        { error: "Access to this dossier has been revoked." },
        { status: 403 }
      );
    }

    const clearanceCode = existing.clearance_code || generateClearanceCode();
    const accessToken = existing.access_token || generateAccessToken();
    const accessTokenHash = hashCredential(accessToken);
    const expiresAt =
      existing.expires_at ||
      (() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return d.toISOString();
      })();

    const nowIso = new Date().toISOString();
    const baseUpdates: Record<string, string | null> = {
      status: "completed",
      tier: resolvedTier.id,
      clearance_code: clearanceCode,
      access_token: accessToken,
      expires_at: expiresAt,
      completed_at: nowIso,
    };
    if (stripeEmail) baseUpdates.stripe_email = stripeEmail;
    if (paymentIntentId) baseUpdates.stripe_payment_intent_id = paymentIntentId;

    let updateRes = await deps.db
      .from("assessments")
      .update({ ...baseUpdates, access_token_hash: accessTokenHash })
      .eq("id", assessmentId);

    if (
      updateRes.error &&
      updateRes.error.message?.toLowerCase().includes("access_token_hash")
    ) {
      updateRes = await deps.db
        .from("assessments")
        .update(baseUpdates)
        .eq("id", assessmentId);
    }

    if (updateRes.error) {
      console.error("[CheckoutVerify] Update failed:", updateRes.error.code || "db_error");
      return NextResponse.json(
        { error: "Failed to persist verified fulfillment." },
        { status: 500 }
      );
    }

    const origin =
      deps.appOrigin?.replace(/\/+$/, "") || url.origin;
    const emailReportUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;

    let emailSent = Boolean(existing.email_sent_at);
    if (stripeEmail && !existing.email_sent_at) {
      const mailRes = await deps.sendEmail({
        to: stripeEmail,
        reportUrl: emailReportUrl,
        clearanceCode,
        tierName: resolvedTier.name,
        expiresAt,
      });
      if (mailRes.sent) {
        emailSent = true;
        const emailMark = await deps.db
          .from("assessments")
          .update({ email_sent_at: new Date().toISOString() })
          .eq("id", assessmentId);
        if (emailMark.error) {
          console.warn(
            "[CheckoutVerify] email_sent_at marker update failed:",
            emailMark.error.code || "db_error"
          );
        }
      } else {
        console.warn(
          `[CheckoutVerify] Magic-link email deferred for assessment ref=${hashForBucket(assessmentId).slice(0, 12)}`
        );
      }
    }

    const res = NextResponse.json({
      verified: true,
      assessmentId,
      tier: resolvedTier.id,
      tierName: resolvedTier.name,
      clearanceCode,
      expiresAt,
      email: stripeEmail,
      emailSent,
      reportUrl: "/report",
    });

    setReportSessionCookie(res, assessmentId, resolvedTier.id, expiresAt);
    return res;
  } catch (err: unknown) {
    console.error(
      "[CheckoutVerify] Exception:",
      err instanceof Error ? err.message : "unknown_error"
    );
    return NextResponse.json(
      { error: "Unable to verify payment session." },
      { status: 500 }
    );
  }
}
