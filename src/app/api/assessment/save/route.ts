import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { DEFAULT_PAID_TIER, resolvePricingTier } from "@/config/pricing";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

/**
 * API: POST /api/assessment/save
 * Pre-saves the assessment payload to obtain a persistent assessment ID before Stripe checkout.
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
    const body = (await req.json()) as {
      answers?: Record<string, unknown>;
      tier?: string;
    };

    if (!body?.answers || typeof body.answers !== "object") {
      return NextResponse.json(
        { error: "Missing assessment answers." },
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
      resolvePricingTier(body.tier)?.id || DEFAULT_PAID_TIER;

    const { data, error } = await supabaseAdmin
      .from("assessments")
      .insert({
        tier: resolvedTier,
        raw_answers: body.answers,
        status: "pending",
      })
      .select("id")
      .single();

    if (error || !data) {
      console.error("Save Assessment Error:", error);
      return NextResponse.json(
        { error: "Failed to initialize assessment." },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: data.id, tier: resolvedTier });
  } catch (err) {
    console.error("Save Assessment Exception:", err);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
