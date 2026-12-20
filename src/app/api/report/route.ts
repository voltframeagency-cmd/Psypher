import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { isStripeConfigured, stripe } from "@/lib/stripe/client";
import {
  generateAccessToken,
  generateClearanceCode,
  hashCredential,
  isValidAccessToken,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  clearReportSessionCookie,
  readReportSessionCookie,
  setReportSessionCookie,
} from "@/lib/security/session";

interface AssessmentRow {
  id: string;
  status: string;
  tier: string | null;
  clearance_code: string | null;
  access_token: string | null;
  access_token_hash?: string | null;
  expires_at: string | null;
  revoked_at?: string | null;
  deleted_at?: string | null;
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
}

/**
 * GET /api/report
 * Server-side report authorization endpoint (Dimension 4 hardened).
 * Authorization order:
 *  1. ?recovery=<one_time_token>  (redeems single-use SHA-256 hashed recovery link)
 *  2. ?token=<access_token>       (SHA-256 digest lookup, legacy fallback)
 *  3. ?session_id=<cs_...>        (server-side Stripe Checkout verification)
 *  4. HttpOnly psypher_report_session cookie (preferred — zero token in URL)
 *
 * Refuses raw ?id= access, revoked/refunded reports, deleted reports, and expired reports.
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
    const recoveryParam = url.searchParams.get("recovery")?.trim();
    const tokenParam = url.searchParams.get("token")?.trim();
    const sessionId = url.searchParams.get("session_id")?.trim();
    const sessionCookie = readReportSessionCookie(req);

    if (!recoveryParam && !tokenParam && !sessionId && !sessionCookie) {
      return NextResponse.json(
        {
          error:
            "Missing authorization session. Open your private magic link or sign in via /unlock.",
        },
        { status: 401 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Report database is not configured in this environment." },
        { status: 503 }
      );
    }

    let assessment: AssessmentRow | null = null;
    let shouldSetCookie = false;

    if (recoveryParam) {
      if (!isValidAccessToken(recoveryParam)) {
        return NextResponse.json(
          { error: "Invalid recovery link format." },
          { status: 401 }
        );
      }

      const recoveryHash = hashCredential(recoveryParam);
      const { data: recRow, error: recErr } = await supabaseAdmin
        .from("recovery_tokens")
        .select("id, assessment_id, expires_at, used_at")
        .eq("token_hash", recoveryHash)
        .maybeSingle();

      if (recErr || !recRow) {
        return NextResponse.json(
          { error: "Recovery link is invalid or unavailable." },
          { status: 404 }
        );
      }

      if (recRow.used_at) {
        return NextResponse.json(
          { error: "This recovery link has already been used. Request a new one at /restore." },
          { status: 403 }
        );
      }

      if (new Date(recRow.expires_at).getTime() < Date.now()) {
        return NextResponse.json(
          { error: "This recovery link has expired. Request a new one at /restore." },
          { status: 403 }
        );
      }

      const { error: consumeErr } = await supabaseAdmin
        .from("recovery_tokens")
        .update({ used_at: new Date().toISOString() })
        .eq("id", recRow.id)
        .is("used_at", null);

      if (consumeErr) {
        return NextResponse.json(
          { error: "Unable to redeem recovery link." },
          { status: 500 }
        );
      }

      const { data } = await supabaseAdmin
        .from("assessments")
        .select("*, reports (*)")
        .eq("id", recRow.assessment_id)
        .maybeSingle();
      assessment = data as AssessmentRow | null;
      shouldSetCookie = true;
    } else if (tokenParam) {
      if (!isValidAccessToken(tokenParam)) {
        return NextResponse.json(
          { error: "Invalid access token format." },
          { status: 401 }
        );
      }

      const tokenHash = hashCredential(tokenParam);
      const hashLookup = await supabaseAdmin
        .from("assessments")
        .select("*, reports (*)")
        .eq("access_token_hash", tokenHash)
        .maybeSingle();

      if (!hashLookup.error && hashLookup.data) {
        assessment = hashLookup.data as AssessmentRow;
      } else {
        // Legacy fallback prior to digest backfill
        const legacyLookup = await supabaseAdmin
          .from("assessments")
          .select("*, reports (*)")
          .eq("access_token", tokenParam)
          .maybeSingle();
        if (legacyLookup.error) {
          console.error("Report lookup error:", legacyLookup.error);
          return NextResponse.json(
            { error: "Failed to retrieve report record." },
            { status: 500 }
          );
        }
        assessment = legacyLookup.data as AssessmentRow | null;
      }
      shouldSetCookie = true;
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
      assessment = data as AssessmentRow | null;
      shouldSetCookie = true;
    } else if (sessionCookie) {
      const { data, error } = await supabaseAdmin
        .from("assessments")
        .select("*, reports (*)")
        .eq("id", sessionCookie.assessmentId)
        .maybeSingle();

      if (error) {
        console.error("Report session lookup error:", error);
        return NextResponse.json(
          { error: "Failed to retrieve report record." },
          { status: 500 }
        );
      }
      assessment = data as AssessmentRow | null;
    }

    if (!assessment || assessment.deleted_at) {
      return NextResponse.json(
        { error: "Report not found for the provided credential." },
        { status: 404 }
      );
    }

    if (assessment.revoked_at) {
      const revokedRes = NextResponse.json(
        { error: "Access to this report has been revoked." },
        { status: 403 }
      );
      clearReportSessionCookie(revokedRes);
      return revokedRes;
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
      const expiredRes = NextResponse.json(
        {
          error:
            "Your report access link has expired. Request a new private link at /restore.",
          code: "REPORT_EXPIRED",
        },
        { status: 410 }
      );
      clearReportSessionCookie(expiredRes);
      return expiredRes;
    }

    const clearanceCode = assessment.clearance_code || generateClearanceCode();
    if (!assessment.access_token) {
      const newToken = generateAccessToken();
      await supabaseAdmin
        .from("assessments")
        .update({
          access_token: newToken,
          access_token_hash: hashCredential(newToken),
          clearance_code: clearanceCode,
        })
        .eq("id", assessment.id);
    }

    const reportRow = Array.isArray(assessment.reports)
      ? assessment.reports[0]
      : assessment.reports;

    const res = NextResponse.json({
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

    if (shouldSetCookie) {
      setReportSessionCookie(
        res,
        assessment.id,
        assessment.tier || "dossier",
        assessment.expires_at
      );
    }

    return res;
  } catch (err: unknown) {
    console.error("Report API Exception:", err);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/report
 * Clears the HttpOnly report session cookie (shared-device sign-out).
 */
export async function DELETE() {
  const res = NextResponse.json({ signedOut: true });
  clearReportSessionCookie(res);
  return res;
}
