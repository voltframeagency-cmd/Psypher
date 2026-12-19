import { NextResponse } from "next/server";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import { resolvePricingTier } from "@/config/pricing";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const body = (await req.json()) as {
      assessmentId?: string;
      tier?: string;
      email?: string;
    };

    const assessmentId = body.assessmentId?.trim();
    const resolvedTier = resolvePricingTier(body.tier);
    const email = body.email?.trim();

    if (!assessmentId || !resolvedTier) {
      return NextResponse.json(
        { error: "Missing assessmentId or valid pricing tier." },
        { status: 400 }
      );
    }

    if (email && !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address for magic-link delivery." },
        { status: 400 }
      );
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: "Payment processor is not configured in this environment." },
        { status: 503 }
      );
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
      },
    });

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      tier: resolvedTier.id,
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
