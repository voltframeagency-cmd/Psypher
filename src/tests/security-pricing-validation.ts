/**
 * PSYPHER SECURITY, PRICING & RATE-LIMIT VALIDATION SUITE
 *
 * Run: npx tsx src/tests/security-pricing-validation.ts
 */

import {
  generateAccessToken,
  generateClearanceCode,
  isValidAccessToken,
  isValidClearanceCode,
  hashForBucket,
} from "../lib/security/keys";
import {
  checkRateLimit,
  __resetRateLimitBuckets,
} from "../lib/security/rateLimit";
import {
  ORDERED_PRICING_TIERS,
  PRICING_TIERS,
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

  // 2. Pricing Reconciliation
  assert(ORDERED_PRICING_TIERS.length === 3, "Exactly 3 canonical pricing tiers");
  assert(PRICING_TIERS.core.unitAmountCents === 2000, "Core tier = $20 (2000 cents)");
  assert(PRICING_TIERS.dossier.unitAmountCents === 5000, "Dossier tier = $50 (5000 cents)");
  assert(PRICING_TIERS.executive.unitAmountCents === 10000, "Executive tier = $100 (10000 cents)");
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

  console.log(`\nRESULTS: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

run();
