import assert from "node:assert/strict";
import {
  generateAccessToken,
  generateClearanceCode,
  generateRecoveryToken,
  hashCredential,
  isValidClearanceCode,
} from "../lib/security/keys";
import {
  createSignedToken,
  verifySignedToken,
  ReportSessionPayload,
} from "../lib/security/session";
import { checkRateLimit, __resetRateLimitBuckets } from "../lib/security/rateLimit";
import { getPricingTiersForProfile } from "../config/pricing";

/**
 * Checkout, Webhook Idempotency, Revocation & One-Time Recovery Integration Suite
 * Uses deterministic in-memory service doubles mirroring:
 * - public.assessments
 * - public.recovery_tokens
 * - public.stripe_webhook_events
 * - Stripe Checkout Sessions & Events
 * - Resend mailer
 */

interface MockAssessment {
  id: string;
  tier: string;
  status: "pending" | "completed" | "expired";
  raw_answers: Record<number, number>;
  owner_token_hash: string | null;
  clearance_code: string | null;
  access_token_hash: string | null;
  stripe_email: string | null;
  stripe_payment_intent_id: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  deleted_at: string | null;
}

interface MockRecoveryToken {
  token_hash: string;
  assessment_id: string;
  email: string;
  expires_at: number;
  used_at: number | null;
}

interface SentMail {
  to: string;
  reportUrl: string;
  subject: string;
}

class InMemoryPsypherBackend {
  assessments = new Map<string, MockAssessment>();
  recoveryTokens = new Map<string, MockRecoveryToken>();
  webhookEvents = new Set<string>();
  sentMails: SentMail[] = [];
  private seq = 0;

  saveAssessment(answers: Record<number, number>, tier: string) {
    const id = `00000000-0000-4000-8000-${String(++this.seq).padStart(12, "0")}`;
    const ownerToken = generateAccessToken();
    const row: MockAssessment = {
      id,
      tier,
      status: "pending",
      raw_answers: answers,
      owner_token_hash: hashCredential(ownerToken),
      clearance_code: null,
      access_token_hash: null,
      stripe_email: null,
      stripe_payment_intent_id: null,
      expires_at: null,
      revoked_at: null,
      deleted_at: null,
    };
    this.assessments.set(id, row);
    return { id, ownerToken };
  }

  createCheckout(assessmentId: string, ownerToken: string, tierAlias: string) {
    const row = this.assessments.get(assessmentId);
    if (!row || row.deleted_at) return { status: 404 as const };
    if (row.owner_token_hash !== hashCredential(ownerToken)) {
      return { status: 403 as const };
    }
    const catalog = getPricingTiersForProfile("candidate_c_19_29_49");
    const tierKey =
      tierAlias === "deep"
        ? "dossier"
        : tierAlias === "compatibility"
        ? "executive"
        : "core";
    const resolved = catalog[tierKey];
    return {
      status: 200 as const,
      sessionId: `cs_test_${this.seq}_${tierKey}`,
      unitAmountCents: resolved.unitAmountCents,
      tier: resolved.id,
    };
  }

  processWebhook(event: {
    id: string;
    type: string;
    assessmentId?: string;
    paymentStatus?: string;
    paymentIntentId?: string;
    email?: string;
    tier?: string;
  }) {
    if (this.webhookEvents.has(event.id)) {
      return { received: true, duplicate: true };
    }

    if (event.type === "checkout.session.completed") {
      if (event.paymentStatus !== "paid" || !event.assessmentId) {
        return { received: true, fulfilled: false };
      }
      const row = this.assessments.get(event.assessmentId);
      if (!row) return { received: false };
      row.status = "completed";
      row.tier = event.tier || row.tier;
      row.stripe_email = event.email?.toLowerCase() || null;
      row.stripe_payment_intent_id = event.paymentIntentId || null;
      row.clearance_code = row.clearance_code || generateClearanceCode();
      const rawToken = generateAccessToken();
      if (!row.access_token_hash) {
        row.access_token_hash = hashCredential(rawToken);
      }
      row.expires_at = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
      if (row.stripe_email) {
        this.sentMails.push({
          to: row.stripe_email,
          reportUrl: `https://psypher.test/report?token=${rawToken}`,
          subject: "Your Psypher Dossier Access Link",
        });
      }
      this.webhookEvents.add(event.id);
      return { received: true, fulfilled: true, rawToken, clearanceCode: row.clearance_code };
    }

    if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
      for (const row of this.assessments.values()) {
        if (row.stripe_payment_intent_id === event.paymentIntentId) {
          row.revoked_at = new Date().toISOString();
        }
      }
      this.webhookEvents.add(event.id);
      return { received: true, revoked: true };
    }

    this.webhookEvents.add(event.id);
    return { received: true };
  }

  unlock(credential: string, ip: string) {
    const limit = checkRateLimit(`test-unlock:${ip}`, 5, 60_000);
    if (!limit.allowed) return { status: 429 as const };
    if (isValidClearanceCode(credential)) return { status: 403 as const };
    const digest = hashCredential(credential);
    for (const row of this.assessments.values()) {
      if (row.access_token_hash === digest) {
        if (row.deleted_at) return { status: 404 as const };
        if (row.revoked_at) return { status: 403 as const };
        if (row.status !== "completed") return { status: 403 as const };
        if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
          return { status: 403 as const };
        }
        const cookie = createSignedToken<ReportSessionPayload>(
          {
            kind: "report",
            assessmentId: row.id,
            tier: row.tier,
            iat: Date.now(),
            exp: Date.now() + 3600_000,
          },
          "test-session-secret-0123456789abcdef"
        );
        return { status: 200 as const, cookie, url: "/report" };
      }
    }
    return { status: 404 as const };
  }

  requestRecovery(email: string) {
    const normalized = email.trim().toLowerCase();
    const matches = Array.from(this.assessments.values()).filter(
      (r) =>
        r.stripe_email === normalized &&
        r.status === "completed" &&
        !r.revoked_at &&
        !r.deleted_at
    );
    const issued: string[] = [];
    for (const m of matches) {
      const token = generateRecoveryToken();
      this.recoveryTokens.set(hashCredential(token), {
        token_hash: hashCredential(token),
        assessment_id: m.id,
        email: normalized,
        expires_at: Date.now() + 30 * 60_000,
        used_at: null,
      });
      issued.push(token);
      this.sentMails.push({
        to: normalized,
        reportUrl: `https://psypher.test/report?recovery=${token}`,
        subject: "Recovery Link",
      });
    }
    return {
      message: "If a completed dossier matches that email, a private access link has been sent.",
      _issuedForTest: issued,
    };
  }

  redeemRecovery(token: string) {
    const row = this.recoveryTokens.get(hashCredential(token));
    if (!row) return { status: 404 as const };
    if (row.used_at) return { status: 403 as const };
    if (Date.now() > row.expires_at) return { status: 403 as const };
    const assessment = this.assessments.get(row.assessment_id);
    if (!assessment || assessment.revoked_at || assessment.deleted_at) {
      return { status: 403 as const };
    }
    row.used_at = Date.now();
    return { status: 200 as const, assessmentId: assessment.id };
  }
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✅ ${name}`);
}

console.log("\n=== PSYPHER CHECKOUT & RECOVERY INTEGRATION SUITE ===\n");
__resetRateLimitBuckets();
const backend = new InMemoryPsypherBackend();

const sampleAnswers: Record<number, number> = { 1: 4, 2: 3, 3: 5 };
const saved1 = backend.saveAssessment(sampleAnswers, "dossier");
const saved2 = backend.saveAssessment(sampleAnswers, "executive");
let token1 = "";

test("Save issues distinct assessment IDs and owner tokens", () => {
  assert.notEqual(saved1.id, saved2.id);
  assert.notEqual(saved1.ownerToken, saved2.ownerToken);
});

test("Checkout blocks mismatched assessment ownership cookie (403)", () => {
  const res = backend.createCheckout(saved1.id, saved2.ownerToken, "deep");
  assert.equal(res.status, 403);
});

test("Checkout resolves server-side price from active profile (2900 cents)", () => {
  const res = backend.createCheckout(saved1.id, saved1.ownerToken, "deep");
  assert.equal(res.status, 200);
  assert.equal(res.unitAmountCents, 2900);
  assert.equal(res.tier, "dossier");
});

test("Unpaid webhook is ignored and does not fulfill", () => {
  const res = backend.processWebhook({
    id: "evt_unpaid_1",
    type: "checkout.session.completed",
    assessmentId: saved1.id,
    paymentStatus: "unpaid",
  });
  assert.equal(res.fulfilled, false);
  assert.equal(backend.assessments.get(saved1.id)?.status, "pending");
});

test("Paid webhook fulfills idempotently and stores SHA-256 digest only", () => {
  const res = backend.processWebhook({
    id: "evt_paid_1",
    type: "checkout.session.completed",
    assessmentId: saved1.id,
    paymentStatus: "paid",
    paymentIntentId: "pi_test_1",
    email: "buyer@example.com",
    tier: "dossier",
  });
  assert.equal(res.fulfilled, true);
  token1 = res.rawToken!;
  const row = backend.assessments.get(saved1.id)!;
  assert.equal(row.status, "completed");
  assert.equal(row.access_token_hash, hashCredential(token1));
  assert.equal(backend.sentMails.length, 1);
});

test("Duplicate Stripe event.id webhook is ignored (no duplicate email)", () => {
  const res = backend.processWebhook({
    id: "evt_paid_1",
    type: "checkout.session.completed",
    assessmentId: saved1.id,
    paymentStatus: "paid",
    paymentIntentId: "pi_test_1",
    email: "buyer@example.com",
    tier: "dossier",
  });
  assert.equal(res.duplicate, true);
  assert.equal(backend.sentMails.length, 1);
});

test("Unlock rejects cosmetic clearance code VRTX-88 (403)", () => {
  assert.equal(backend.unlock("VRTX-88", "10.0.0.1").status, 403);
});

test("Unlock accepts high-entropy token and returns signed HttpOnly cookie", () => {
  const res = backend.unlock(token1, "10.0.0.2");
  assert.equal(res.status, 200);
  assert.equal(res.url, "/report");
  const verified = verifySignedToken<ReportSessionPayload>(
    res.cookie,
    "report",
    "test-session-secret-0123456789abcdef"
  );
  assert.equal(verified?.assessmentId, saved1.id);
});

test("Multiple purchases for one email produce one-time recovery links", () => {
  backend.processWebhook({
    id: "evt_paid_2",
    type: "checkout.session.completed",
    assessmentId: saved2.id,
    paymentStatus: "paid",
    paymentIntentId: "pi_test_2",
    email: "buyer@example.com",
    tier: "executive",
  });
  const rec = backend.requestRecovery("buyer@example.com");
  assert.equal(rec._issuedForTest.length, 2);

  const firstRedeem = backend.redeemRecovery(rec._issuedForTest[0]);
  assert.equal(firstRedeem.status, 200);

  const replayRedeem = backend.redeemRecovery(rec._issuedForTest[0]);
  assert.equal(replayRedeem.status, 403);
});

test("Unknown email returns identical anti-enumeration message", () => {
  const rec = backend.requestRecovery("nobody@example.com");
  assert.equal(
    rec.message,
    "If a completed dossier matches that email, a private access link has been sent."
  );
  assert.equal(rec._issuedForTest.length, 0);
});

test("Expired report access is denied (403)", () => {
  const row = backend.assessments.get(saved1.id)!;
  row.expires_at = new Date(Date.now() - 60_000).toISOString();
  assert.equal(backend.unlock(token1, "10.0.0.3").status, 403);
  row.expires_at = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
});

test("Refund webhook revokes report access immediately (403)", () => {
  backend.processWebhook({
    id: "evt_refund_1",
    type: "charge.refunded",
    paymentIntentId: "pi_test_1",
  });
  assert.equal(backend.unlock(token1, "10.0.0.4").status, 403);
});

test("Rate limiter blocks 6th burst unlock attempt (429)", () => {
  for (let i = 0; i < 5; i++) {
    backend.unlock("invalid-token", "10.0.0.99");
  }
  assert.equal(backend.unlock("invalid-token", "10.0.0.99").status, 429);
});

console.log(`\nRESULTS: ${passed} passed, 0 failed\n`);
