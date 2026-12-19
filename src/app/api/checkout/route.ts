import { NextResponse } from "next/server";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import {
  getActivePricingProfileId,
  resolvePricingTier,
} from "@/config/pricing";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readAssessmentOwnerCookie } from "@/lib/security/session";
import {
  isValidEmail,
  parseJsonWithLimit,
} from "@/lib/security/validation";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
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

    // Verify HttpOnly assessment ownership cookie if present
    const ownerCookie = readAssessmentOwnerCookie(req);
    if (ownerCookie && ownerCookie.assessmentId !== assessmentId) {
      return NextResponse.json(
        { error: "Assessment ownership verification failed." },
        { status: 403 }
      );
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: "Payment processor is not configured in this environment." },
        { status: 503 }
      );
    }

    // Verify record exists and is not deleted when Supabase is configured
    if (isSupabaseAdminConfigured()) {
      const { data: row } = await supabaseAdmin
        .from("assessments")
        .select("id, status, deleted_at")
        .eq("id", assessmentId)
        .maybeSingle();

      if (row && row.deleted_at) {
        return NextResponse.json(
          { error: "This assessment is no longer available for purchase." },
          { status: 410 }
        );
      }
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
      new URL(req.url).origin;

    const session = await stripe.checkout.sessions.create({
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
    console.error("Stripe Checkout Error:", err);
    return NextResponse.json(
      { error: "Unable to initialize payment session." },
      { status: 500 }
    );
  }
}
