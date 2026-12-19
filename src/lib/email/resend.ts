/**
 * Env-gated Resend REST mailer for Personal Intelligence Dossier magic-link delivery.
 * Gracefully degrades with a structured result when RESEND_API_KEY is not configured.
 */

export interface DossierEmailEntry {
  tierName: string;
  clearanceCode?: string | null;
  reportUrl: string;
  expiresAt?: string | null;
}

export interface DossierMagicLinkParams {
  to: string;
  reportUrl: string;
  clearanceCode?: string | null;
  tierName?: string;
  expiresAt?: string | null;
  dossiers?: DossierEmailEntry[];
}

export interface EmailSendResult {
  sent: boolean;
  providerId?: string;
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendDossierMagicLinkEmail(
  params: DossierMagicLinkParams
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    console.warn("[Psypher Mailer] RESEND_API_KEY not configured — skipping magic-link email send.");
    return { sent: false, reason: "RESEND_API_KEY_NOT_CONFIGURED" };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Psypher Intelligence <onboarding@resend.dev>";
  const safeTier = escapeHtml(params.tierName || "Personal Intelligence Dossier");
  const safeCode = escapeHtml(params.clearanceCode || "ASSIGNED");
  const safeUrl = escapeHtml(params.reportUrl);
  const expiryLabel = params.expiresAt
    ? new Date(params.expiresAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "30 days from purchase";

  const subject = `Your Psypher ${params.tierName || "Personal Intelligence Dossier"} Access Link`;

  const extraDossiersText =
    params.dossiers && params.dossiers.length > 1
      ? [
          "",
          "All available dossiers for this email:",
          ...params.dossiers.map(
            (d, i) =>
              `  ${i + 1}. ${d.tierName} (Ref: ${d.clearanceCode || "ASSIGNED"}) — ${d.reportUrl}`
          ),
        ]
      : [];

  const text = [
    `Your Psypher ${params.tierName || "Personal Intelligence Dossier"} is ready.`,
    "",
    `Direct Access Link (keep private): ${params.reportUrl}`,
    `Visual Reference ID: ${params.clearanceCode || "ASSIGNED"}`,
    `Access Window: Available through ${expiryLabel}`,
    ...extraDossiersText,
    "",
    "Note: Your visual reference ID is a display identifier only. Use the private link above to open your dossier.",
    "",
    "Psypher — Psychometric Intelligence Platform",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:40px 20px;background:#07070A;color:#F4F4F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#0D0D12;border:1px solid #27272A;border-radius:16px;padding:40px;">
      <tr>
        <td>
          <p style="margin:0 0 12px;font-family:monospace;font-size:10px;letter-spacing:0.35em;text-transform:uppercase;color:#A78BFA;">
            PSYPHER // INTELLIGENCE PLATFORM
          </p>
          <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:28px;font-weight:400;line-height:1.25;color:#FFFFFF;">
            Your ${safeTier} is Ready
          </h1>
          <p style="margin:0 0 28px;font-size:15px;line-height:1.65;color:#A1A1AA;">
            Use the private link below to open your report. For your security, access requires this high-entropy token link rather than your visual reference ID.
          </p>
          <p style="margin:0 0 28px;">
            <a href="${safeUrl}" style="display:inline-block;padding:14px 28px;background:#6D28D9;color:#FFFFFF;text-decoration:none;font-family:monospace;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;border-radius:999px;">
              Open Personal Dossier
            </a>
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #27272A;padding-top:20px;margin-top:8px;">
            <tr>
              <td style="font-family:monospace;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#71717A;padding-bottom:6px;">
                Visual Reference ID (Display Only)
              </td>
              <td align="right" style="font-family:monospace;font-size:12px;font-weight:700;color:#E4E4E7;padding-bottom:6px;">
                ${safeCode}
              </td>
            </tr>
            <tr>
              <td style="font-family:monospace;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#71717A;">
                Access Window
              </td>
              <td align="right" style="font-family:monospace;font-size:11px;color:#A1A1AA;">
                Through ${escapeHtml(expiryLabel)}
              </td>
            </tr>
          </table>
          <p style="margin:24px 0 0;font-size:11px;line-height:1.5;color:#52525B;">
            If the button does not open, paste this URL into your browser:<br />
            <span style="color:#A1A1AA;word-break:break-all;">${safeUrl}</span>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[Psypher Mailer] Resend API error:", res.status, errBody);
      return { sent: false, reason: `RESEND_HTTP_${res.status}` };
    }

    const payload = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, providerId: payload.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNKNOWN_FETCH_ERROR";
    console.error("[Psypher Mailer] Network failure:", msg);
    return { sent: false, reason: msg };
  }
}
