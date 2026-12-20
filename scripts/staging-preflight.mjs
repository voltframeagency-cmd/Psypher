import fs from "node:fs";
import path from "node:path";

/**
 * Automated Connected Staging Preflight Audit (Wave 4B — Priority 8)
 * STRICTLY NEVER prints secret values. Reports presence/absence, mode safety,
 * required SQL migrations, and optional DB reachability when configured.
 */

const REQUIRED_ENV = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "PSYPHER_SESSION_SECRET",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "NEXT_PUBLIC_APP_URL",
];

const EXPECTED_MIGRATIONS = [
  "20261218_add_access_token_security.sql",
  "20261219_production_hardening.sql",
];

function isRealValue(val) {
  if (!val || !val.trim()) return false;
  const low = val.toLowerCase();
  if (low.includes("placeholder.supabase.co")) return false;
  if (low.endsWith(".dummy")) return false;
  return true;
}

(async () => {
  const envStatus = REQUIRED_ENV.map((key) => {
    const raw = process.env[key];
    return {
      key,
      present: isRealValue(raw),
    };
  });

  const stripeKey = process.env.STRIPE_SECRET_KEY || "";
  const stripeMode = !isRealValue(stripeKey)
    ? "MISSING"
    : stripeKey.startsWith("sk_live_")
      ? "LIVE_BLOCKED"
      : stripeKey.startsWith("sk_test_")
        ? "TEST_MODE_OK"
        : "INVALID_PREFIX";

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const appUrlStatus = !isRealValue(appUrl)
    ? "MISSING"
    : /^https?:\/\//.test(appUrl)
      ? appUrl.startsWith("https://")
        ? "HTTPS_OK"
        : "HTTP_LOCAL_ONLY"
      : "INVALID_URL";

  const migDir = path.join(process.cwd(), "supabase", "migrations");
  const foundMigs = fs.existsSync(migDir) ? fs.readdirSync(migDir) : [];
  const migrations = EXPECTED_MIGRATIONS.map((name) => ({
    name,
    present: foundMigs.includes(name),
  }));

  let dbReachability = "SKIPPED_MISSING_CREDENTIALS";
  if (
    isRealValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isRealValue(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
    process.env.PSYPHER_PREFLIGHT_PING === "true"
  ) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/assessments?select=id&limit=1`,
        {
          headers: {
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          },
        }
      );
      dbReachability = res.ok ? "CONNECTED_OK" : `HTTP_${res.status}`;
    } catch {
      dbReachability = "CONNECTION_ERROR";
    }
  }

  const missingEnv = envStatus.filter((e) => !e.present).map((e) => e.key);
  const readyForConnectedStaging =
    missingEnv.length === 0 &&
    stripeMode === "TEST_MODE_OK" &&
    migrations.every((m) => m.present);

  const report = {
    checkedAt: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV || "unset",
    stripeMode,
    appUrlStatus,
    dbReachability,
    readyForConnectedStaging,
    envStatus,
    migrations,
    missingExternalDependencies: missingEnv,
    securityNote: "Secret values are intentionally never printed or persisted.",
  };

  console.log(JSON.stringify(report, null, 2));

  if (stripeMode === "LIVE_BLOCKED") {
    console.error("ERROR: sk_live_ detected! Live Stripe keys are strictly blocked in staging preflight.");
    process.exit(2);
  }
  if (process.argv.includes("--strict") && !readyForConnectedStaging) {
    process.exit(1);
  }
})();
