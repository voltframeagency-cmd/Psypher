import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSupabaseAdminConfigured,
  supabaseAdmin as defaultSupabaseAdmin,
} from "@/lib/supabase/admin";
import {
  generateAccessToken,
  generateClearanceCode,
  generateRecoveryToken,
  hashCredential,
  hashForBucket,
} from "@/lib/security/keys";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { sendDossierMagicLinkEmail as defaultSendEmail } from "@/lib/email/resend";
import { resolvePricingTier } from "@/config/pricing";
import { isValidEmail, parseJsonWithLimit } from "@/lib/security/validation";

const GENERIC_MESSAGE =
  "If a completed dossier matches that email, a private access link has been sent.";

const RECOVERY_TTL_MINUTES = 30;

export interface RecoverDeps {
  db: SupabaseClient;
  sendEmail: typeof defaultSendEmail;
  isDbReady: () => boolean;
  appOrigin?: string;
}

export async function handleRecover(
  req: Request,
  overrides?: Partial<RecoverDeps>
): Promise<Response> {
  const deps: RecoverDeps = {
    db: overrides?.db ?? defaultSupabaseAdmin,
    sendEmail: overrides?.sendEmail ?? defaultSendEmail,
    isDbReady: overrides?.isDbReady ?? isSupabaseAdminConfigured,
    appOrigin: overrides?.appOrigin ?? process.env.NEXT_PUBLIC_APP_URL,
  };

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`recover:ip:${ip}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many recovery requests. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const parsed = await parseJsonWithLimit<{ email?: string }>(req, 4096);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    const email = parsed.data.email?.trim().toLowerCase();
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const emailLimit = checkRateLimit(
      `recover:email:${hashForBucket(email)}`,
      3,
      15 * 60 * 1000
    );
    if (!emailLimit.allowed) {
      return NextResponse.json({ message: GENERIC_MESSAGE }, { status: 200 });
    }

    if (!deps.isDbReady()) {
      return NextResponse.json(
        { error: "Recovery service is not configured in this environment." },
        { status: 503 }
      );
    }

    const { data: assessments, error } = await deps.db
      .from("assessments")
      .select("id, tier, clearance_code, access_token, expires_at, status, revoked_at, deleted_at")
      .ilike("stripe_email", email)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      console.error("[Recover] Query failed:", error.code || "db_error");
      return NextResponse.json(
        { error: "Recovery service temporarily unavailable." },
        { status: 500 }
      );
    }

    if (!assessments || assessments.length === 0) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const active = assessments.filter((row) => !row.revoked_at && !row.deleted_at);
    if (active.length === 0) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const origin =
      deps.appOrigin?.replace(/\/+$/, "") || new URL(req.url).origin;

    const dossierLinks: Array<{
      tierName: string;
      clearanceCode: string;
      reportUrl: string;
      expiresAt: string | null;
    }> = [];

    for (const assessment of active) {
      const clearanceCode = assessment.clearance_code || generateClearanceCode();
      const tierName =
        resolvePricingTier(assessment.tier)?.name ||
        "Personal Intelligence Dossier";

      const oneTimeToken = generateRecoveryToken();
      const recExpires = new Date(
        Date.now() + RECOVERY_TTL_MINUTES * 60 * 1000
      ).toISOString();

      const { error: recErr } = await deps.db
        .from("recovery_tokens")
        .insert({
          assessment_id: assessment.id,
          token_hash: hashCredential(oneTimeToken),
          email,
          expires_at: recExpires,
        });

      let reportUrl: string;
      if (!recErr) {
        reportUrl = `${origin}/report?recovery=${encodeURIComponent(oneTimeToken)}`;
      } else {
        let accessToken = assessment.access_token;
        if (!accessToken) {
          accessToken = generateAccessToken();
          const backfill = await deps.db
            .from("assessments")
            .update({
              access_token: accessToken,
              access_token_hash: hashCredential(accessToken),
              clearance_code: clearanceCode,
            })
            .eq("id", assessment.id);
          if (backfill.error) {
            console.warn("[Recover] Token backfill failed:", backfill.error.code || "db_error");
          }
        }
        reportUrl = `${origin}/report?token=${encodeURIComponent(accessToken)}`;
      }

      dossierLinks.push({
        tierName,
        clearanceCode,
        reportUrl,
        expiresAt: assessment.expires_at,
      });
    }

    const primary = dossierLinks[0];
    const mailRes = await deps.sendEmail({
      to: email,
      reportUrl: primary.reportUrl,
      clearanceCode: primary.clearanceCode,
      tierName: primary.tierName,
      expiresAt: primary.expiresAt,
      dossiers: dossierLinks.length > 1 ? dossierLinks : undefined,
    });

    if (mailRes.sent) {
      const emailMark = await deps.db
        .from("assessments")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", active[0].id);
      if (emailMark.error) {
        console.warn("[Recover] email_sent_at marker update failed:", emailMark.error.code || "db_error");
      }
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error(
      "[Recover] Exception:",
      error instanceof Error ? error.message : "unknown_error"
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
