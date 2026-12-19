/**
 * PSYPHER SECURITY, PRICING & RATE-LIMIT VALIDATION SUITE
 *
 * Run: npx tsx src/tests/security-pricing-validation.ts
 */

import {
  generateAccessToken,
  generateClearanceCode,
  generateRecoveryToken,
  hashCredential,
  isValidAccessToken,
  isValidClearanceCode,
  hashForBucket,
} from "../lib/security/keys";
import {
  createSignedToken,
  verifySignedToken,
  ReportSessionPayload,
} from "../lib/security/session";
import { validateAssessmentAnswers } from "../lib/security/validation";
import { isLiveStripeKey } from "../lib/stripe/client";
import {
  checkRateLimit,
  checkRateLimitPersistent,
  __resetRateLimitBuckets,
} from "../lib/security/rateLimit";
import {
  ORDERED_PRICING_TIERS,
  PRICING_PROFILES,
  PRICING_TIERS,
  getActivePricingProfileId,
  getPricingTiersForProfile,
  resolvePricingTier,
  toReportViewMode,
} from "../config/pricing";

let passed = 0;
let failed = 0;

function assert(cond: boolean, label: string, detail?: string) {
  if (cond) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ ${label}${detail ? ` — ${detail}` : ""}`);
    failed++;
  }
}

function run() {
  console.log("\n=== PSYPHER SECURITY & PRICING VALIDATION ===\n");

  // 1. Access Token Entropy & Validation
  const tokens = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const t = generateAccessToken();
    assert(isValidAccessToken(t), `Token #${i} format valid`);
    tokens.add(t);
  }
  assert(tokens.size === 100, "100 generated tokens are all unique");
  const sampleToken = generateAccessToken();
  assert(sampleToken.length >= 43, `Token length >= 43 chars (256-bit base64url), got ${sampleToken.length}`);

  // UUID backfill acceptance
  assert(
    isValidAccessToken("550e8400-e29b-41d4-a716-446655440000"),
    "UUID v4 backfilled token accepted by isValidAccessToken"
  );

  // Clearance codes are cosmetic only and MUST NOT pass access-token validation
  const code = generateClearanceCode();
  assert(isValidClearanceCode(code), `Clearance code ${code} matches visual format`);
  assert(!isValidAccessToken(code), `Clearance code ${code} rejected as access token`);
  assert(!isValidAccessToken("VRTX-88"), "Hardcoded VRTX-88 rejected as access token");
  assert(!isValidAccessToken("short"), "Short string rejected as access token");
  assert(hashForBucket("VRTX-88").length === 16, "hashForBucket returns 16-hex digest");

  // 2. Pricing Reconciliation (default is Candidate D $29/$39 test mode)
  assert(ORDERED_PRICING_TIERS.length === 3, "Exactly 3 canonical pricing tiers");
  assert(getActivePricingProfileId() === "candidate_d_29_39", "Default pricing profile is candidate_d_29_39 (not legacy $20/$50/$100)");
  assert(PRICING_TIERS.core.unitAmountCents === 2900, "Active default core tier = $29 (2900 cents)");
  assert(PRICING_TIERS.dossier.unitAmountCents === 2900, "Active default dossier tier = $29 (2900 cents)");
  assert(PRICING_TIERS.executive.unitAmountCents === 3900, "Active default executive tier = $39 (3900 cents)");
  assert(PRICING_TIERS.dossier.highlighted === true, "Personal Intelligence Dossier is highlighted tier");

  assert(resolvePricingTier("basic")?.id === "core", "Alias 'basic' -> core");
  assert(resolvePricingTier("quick")?.id === "core", "Alias 'quick' -> core");
  assert(resolvePricingTier("deep")?.id === "dossier", "Alias 'deep' -> dossier");
  assert(resolvePricingTier("compatibility")?.id === "executive", "Alias 'compatibility' -> executive");
  assert(resolvePricingTier("full_decode")?.id === "executive", "Alias 'full_decode' -> executive");
  assert(resolvePricingTier("free_hack") === null, "Unknown tier rejected (null)");
  assert(toReportViewMode("core") === "basic", "Report view mode core -> basic");
  assert(toReportViewMode("dossier") === "deep", "Report view mode dossier -> deep");
  assert(toReportViewMode("executive") === "compatibility", "Report view mode executive -> compatibility");

  // 3. Sliding-Window Rate Limiter
  __resetRateLimitBuckets();
  for (let i = 1; i <= 5; i++) {
    const r = checkRateLimit("test:ip:1", 5, 60_000);
    assert(r.allowed === true, `Rate limit request ${i}/5 allowed`);
  }
  const blocked = checkRateLimit("test:ip:1", 5, 60_000);
  assert(blocked.allowed === false, "6th request blocked by rate limiter");
  assert(blocked.retryAfterSec > 0, `Blocked response returns retryAfterSec > 0 (${blocked.retryAfterSec}s)`);
  const otherIp = checkRateLimit("test:ip:2", 5, 60_000);
  assert(otherIp.allowed === true, "Independent bucket unaffected by blocked IP");

  // 4. SHA-256 Digest & Recovery Token
  const digestA = hashCredential("psypher-test-token");
  const digestB = hashCredential("psypher-test-token");
  assert(digestA.length === 64 && digestA === digestB, "hashCredential produces deterministic 64-hex SHA-256");
  assert(isValidAccessToken(generateRecoveryToken()), "generateRecoveryToken produces valid 256-bit token");

  // 5. Signed HttpOnly Session Cookies (valid, tampered, expired)
  const testSecret = "unit-test-secret-0123456789abcdef";
  const validTok = createSignedToken<ReportSessionPayload>(
    {
      kind: "report",
      assessmentId: "assess-123",
      tier: "dossier",
      iat: Date.now(),
      exp: Date.now() + 60_000,
    },
    testSecret
  );
  assert(
    verifySignedToken<ReportSessionPayload>(validTok, "report", testSecret)?.assessmentId === "assess-123",
    "verifySignedToken accepts valid signed session"
  );
  assert(
    verifySignedToken<ReportSessionPayload>(validTok + "x", "report", testSecret) === null,
    "verifySignedToken rejects tampered signature"
  );
  const expiredTok = createSignedToken<ReportSessionPayload>(
    {
      kind: "report",
      assessmentId: "assess-123",
      tier: "dossier",
      iat: Date.now() - 120_000,
      exp: Date.now() - 60_000,
    },
    testSecret
  );
  assert(
    verifySignedToken<ReportSessionPayload>(expiredTok, "report", testSecret) === null,
    "verifySignedToken rejects expired session"
  );

  // 6. Assessment Answer Schema Validation
  assert(validateAssessmentAnswers({ 1: 4, 2: 2, "1A": 50 }).valid === true, "validateAssessmentAnswers accepts valid Likert & scenario entries");
  assert(validateAssessmentAnswers({ 1: 9 }).valid === false, "validateAssessmentAnswers rejects out-of-range Likert score");
  assert(validateAssessmentAnswers({}).valid === false, "validateAssessmentAnswers rejects empty map");
  const oversized: Record<string, number> = {};
  for (let i = 1; i <= 250; i++) oversized[String(i)] = 3;
  assert(validateAssessmentAnswers(oversized).valid === false, "validateAssessmentAnswers rejects oversized payload");

  // 7. Configurable Pricing Profiles & Live-Key Guardrail
  const expectedProfiles = [
    "candidate_a_19",
    "candidate_b_29",
    "candidate_c_19_29_49",
    "candidate_d_29_39",
    "legacy_20_50_100",
  ] as const;
  assert(Object.keys(PRICING_PROFILES).length === 5, "Exactly 5 configurable pricing profiles");
  for (const pid of expectedProfiles) {
    const tiers = getPricingTiersForProfile(pid);
    assert(tiers.dossier.unitAmountCents > 0, `Profile ${pid} dossier price valid (${tiers.dossier.priceLabel})`);
  }
  assert(getPricingTiersForProfile("candidate_c_19_29_49").dossier.unitAmountCents === 2900, "Candidate C dossier = $29");
  assert(getPricingTiersForProfile("candidate_d_29_39").executive.unitAmountCents === 3900, "Candidate D executive = $39");
  assert(isLiveStripeKey("sk_live_abc123") === true, "isLiveStripeKey blocks sk_live_ key");
  assert(isLiveStripeKey("sk_test_abc123") === false, "isLiveStripeKey allows sk_test_ key");

  // 8. Persistent Rate Limiter RPC Integration (service double)
  const runPersistent = async () => {
    const rpcDouble = {
      rpc: async () => ({
        data: [{ allowed: false, remaining: 0, retry_after_sec: 42 }],
        error: null,
      }),
    };
    const blockedRes = await checkRateLimitPersistent("test:persist", 5, 60_000, rpcDouble);
    assert(blockedRes.allowed === false && blockedRes.source === "persistent" && blockedRes.retryAfterSec === 42, "checkRateLimitPersistent honors RPC deny response");

    const fallbackRes = await checkRateLimitPersistent("test:fallback", 5, 60_000, {
      rpc: async () => { throw new Error("DB unavailable"); },
    });
    assert(fallbackRes.allowed === true && fallbackRes.source === "memory", "checkRateLimitPersistent gracefully falls back to memory");

    console.log(`\nRESULTS: ${passed} passed, ${failed} failed\n`);
    if (failed > 0) process.exit(1);
  };
  runPersistent();
}

run();
