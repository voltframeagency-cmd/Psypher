import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import {
  generateAccessToken,
  generateClearanceCode,
  isValidAccessToken,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

/**
 * GET /api/report?token=<access_token> | ?session_id=<cs_...>
 * Server-side report authorization endpoint.
 * Replaces direct client-side supabaseAdmin queries and refuses raw ?id= access.
 */
export async function GET(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`report:ip:${ip}`, 30, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many report requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token")?.trim();
    const sessionId = url.searchParams.get("session_id")?.trim();

    if (!token && !sessionId) {
      return NextResponse.json(
        { error: "Missing authorization token. Open your private magic link or sign in via /unlock." },
        { status: 401 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Report database is not configured in this environment." },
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
      raw_answers: Record<string, unknown> | null;
      reports?:
        | {
            text_sample?: string | null;
            content_text?: string | null;
            scores?: Record<string, unknown> | null;
          }
        | Array<{
            text_sample?: string | null;
            content_text?: string | null;
            scores?: Record<string, unknown> | null;
          }>
        | null;
    } | null = null;

    if (token) {
      if (!isValidAccessToken(token)) {
        return NextResponse.json(
          { error: "Invalid access token format." },
          { status: 401 }
        );
      }

      const { data, error } = await supabaseAdmin
        .from("assessments")
        .select("*, reports (*)")
        .eq("access_token", token)
        .maybeSingle();

      if (error) {
        console.error("Report lookup error:", error);
        return NextResponse.json(
          { error: "Failed to retrieve report record." },
          { status: 500 }
        );
      }
      assessment = data;
    } else if (sessionId) {
      if (!sessionId.startsWith("cs_") || !isStripeConfigured()) {
        return NextResponse.json(
          { error: "Invalid or unverifiable checkout session." },
          { status: 401 }
        );
      }

      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status !== "paid") {
        return NextResponse.json(
          { error: "Payment for this session is not complete." },
          { status: 403 }
        );
      }

      const assessmentId =
        session.client_reference_id || session.metadata?.assessmentId;
      if (!assessmentId) {
        return NextResponse.json(
          { error: "Checkout session missing assessment reference." },
          { status: 404 }
        );
      }

      const { data } = await supabaseAdmin
        .from("assessments")
        .select("*, reports (*)")
        .eq("id", assessmentId)
        .maybeSingle();
      assessment = data;
    }

    if (!assessment) {
      return NextResponse.json(
        { error: "Report not found for the provided credential." },
        { status: 404 }
      );
    }

    if (assessment.status !== "completed") {
      return NextResponse.json(
        { error: "Payment has not been verified for this assessment yet." },
        { status: 403 }
      );
    }

    if (
      assessment.expires_at &&
      new Date(assessment.expires_at).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "Access link expired. Request a new link at /restore." },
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

    const reportRow = Array.isArray(assessment.reports)
      ? assessment.reports[0]
      : assessment.reports;

    return NextResponse.json({
      authorized: true,
      assessmentId: assessment.id,
      tier: assessment.tier || "dossier",
      clearanceCode,
      expiresAt: assessment.expires_at,
      rawAnswers: assessment.raw_answers || null,
      textSample: reportRow?.text_sample || null,
      reportContent: reportRow?.content_text || null,
      storedScores: reportRow?.scores || null,
    });
  } catch (err: unknown) {
    console.error("Report API Exception:", err);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
