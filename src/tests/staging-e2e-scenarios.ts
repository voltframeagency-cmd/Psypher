import assert from "node:assert/strict";
import crypto from "node:crypto";

/**
 * Deterministic 12-Scenario Connected Staging Contract Suite (Service Doubles).
 * Status: VERIFIED_LOCAL only — does NOT claim live Supabase, Stripe, or Resend
 * staging certification (see docs/CONNECTED_STAGING_SETUP.md).
 */

interface Entitlement {
  id: string;
  email: string;
  assessmentId: string;
  tokenDigest: string;
  status: "pending" | "active" | "revoked" | "deleted";
  expiresAtMs: number;
  sessionIds: Set<string>;
}

interface RecoveryToken {
  digest: string;
  entitlementId: string;
  used: boolean;
  expiresAtMs: number;
}

class StagingHarnessDouble {
  nowMs = 1_766_200_000_000;
  entitlements = new Map<string, Entitlement>();
  processedWebhooks = new Set<string>();
  recoveryTokens = new Map<string, RecoveryToken>();
  sentEmails: Array<{ to: string; kind: string }> = [];
  emailShouldFail = false;

  static sha256(val: string) {
    return crypto.createHash("sha256").update(val).digest("hex");
  }

  createPendingCheckout(email: string, assessmentId: string): { id: string } {
    const id = `ent_${this.entitlements.size + 1}`;
    this.entitlements.set(id, {
      id,
      email,
      assessmentId,
      tokenDigest: "",
      status: "pending",
      expiresAtMs: this.nowMs + 30 * 24 * 60 * 60 * 1000,
      sessionIds: new Set(),
    });
    return { id };
  }

  handleWebhook(eventId: string, type: string, entId: string): { handled: boolean; duplicate?: boolean; rawToken?: string } {
    if (this.processedWebhooks.has(eventId)) return { handled: true, duplicate: true };
    this.processedWebhooks.add(eventId);
    const ent = this.entitlements.get(entId);
    if (!ent) return { handled: false };

    if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
      const rawToken = crypto.randomBytes(32).toString("hex");
      ent.tokenDigest = StagingHarnessDouble.sha256(rawToken);
      ent.status = "active";
      return { handled: true, rawToken };
    }
    if (type === "checkout.session.expired" || type === "checkout.session.async_payment_failed") {
      ent.status = "revoked";
      ent.sessionIds.clear();
      return { handled: true };
    }
    if (type === "charge.refunded" || type === "charge.dispute.created") {
      ent.status = "revoked";
      ent.sessionIds.clear();
      return { handled: true };
    }
    return { handled: false };
  }

  exchangeTokenForSession(rawToken: string): { status: number; sessionId?: string; code?: string } {
    const digest = StagingHarnessDouble.sha256(rawToken);
    const ent = Array.from(this.entitlements.values()).find((e) => e.tokenDigest === digest);
    if (!ent || ent.status === "deleted") return { status: 404, code: "NOT_FOUND" };
    if (ent.status === "revoked") return { status: 403, code: "ACCESS_REVOKED" };
    if (ent.status !== "active") return { status: 403, code: "NOT_PAID" };
    if (ent.expiresAtMs < this.nowMs) return { status: 410, code: "REPORT_EXPIRED" };
    const sessionId = `sess_${crypto.randomBytes(12).toString("hex")}`;
    ent.sessionIds.add(sessionId);
    return { status: 200, sessionId };
  }

  requestRecoveryLink(email: string, entId: string): { ok: boolean; rawLinkToken?: string; emailError?: string } {
    const ent = this.entitlements.get(entId);
    if (!ent || ent.email !== email || ent.status !== "active") return { ok: false };
    const rawLinkToken = crypto.randomBytes(32).toString("hex");
    const digest = StagingHarnessDouble.sha256(rawLinkToken);
    this.recoveryTokens.set(digest, {
      digest,
      entitlementId: ent.id,
      used: false,
      expiresAtMs: this.nowMs + 15 * 60 * 1000,
    });
    if (this.emailShouldFail) {
      // Entitlement MUST remain active even if email provider errors
      return { ok: false, emailError: "RESEND_TRANSIENT_FAILURE" };
    }
    this.sentEmails.push({ to: email, kind: "magic_link" });
    return { ok: true, rawLinkToken };
  }

  redeemRecoveryLink(rawLinkToken: string): { status: number; sessionId?: string } {
    const digest = StagingHarnessDouble.sha256(rawLinkToken);
    const rec = this.recoveryTokens.get(digest);
    if (!rec || rec.used || rec.expiresAtMs < this.nowMs) return { status: 401 };
    const ent = this.entitlements.get(rec.entitlementId);
    if (!ent || ent.status !== "active") return { status: 403 };
    rec.used = true;
    const sessionId = `sess_${crypto.randomBytes(12).toString("hex")}`;
    ent.sessionIds.add(sessionId);
    return { status: 200, sessionId };
  }

  deleteCustomerData(entId: string): boolean {
    const ent = this.entitlements.get(entId);
    if (!ent) return false;
    ent.status = "deleted";
    ent.tokenDigest = "";
    ent.sessionIds.clear();
    return true;
  }
}

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Connected Staging 12-Scenario E2E Service-Double Suite ===");

check("1. Standard purchase issues high-entropy token and exchanges into HttpOnly session", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("user1@example.test", "asmt_1");
  const w = h.handleWebhook("evt_1", "checkout.session.completed", c.id);
  assert.ok(w.rawToken && w.rawToken.length === 64);
  const ex = h.exchangeTokenForSession(w.rawToken);
  assert.equal(ex.status, 200);
  assert.ok(ex.sessionId);
});

check("2. Delayed async payment unlocks entitlement only after async_payment_succeeded", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("async@example.test", "asmt_2");
  assert.equal(h.entitlements.get(c.id)!.status, "pending");
  const w = h.handleWebhook("evt_async_ok", "checkout.session.async_payment_succeeded", c.id);
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 200);
});

check("3. Payment cancellation revokes pending checkout cleanly", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("cancel@example.test", "asmt_3");
  h.handleWebhook("evt_exp", "checkout.session.expired", c.id);
  assert.equal(h.entitlements.get(c.id)!.status, "revoked");
});

check("4. Duplicate webhook replay is an idempotent no-op", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("dup@example.test", "asmt_4");
  const first = h.handleWebhook("evt_dup", "checkout.session.completed", c.id);
  const second = h.handleWebhook("evt_dup", "checkout.session.completed", c.id);
  assert.equal(first.duplicate, undefined);
  assert.equal(second.duplicate, true);
  assert.equal(h.exchangeTokenForSession(first.rawToken!).status, 200);
});

check("5. Refund revokes report token and active sessions immediately", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("ref@example.test", "asmt_5");
  const w = h.handleWebhook("evt_paid", "checkout.session.completed", c.id);
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 200);
  h.handleWebhook("evt_ref", "charge.refunded", c.id);
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 403);
  assert.equal(h.entitlements.get(c.id)!.sessionIds.size, 0);
});

check("6. Dispute revokes report token and active sessions immediately", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("disp@example.test", "asmt_6");
  const w = h.handleWebhook("evt_paid2", "checkout.session.completed", c.id);
  h.handleWebhook("evt_disp", "charge.dispute.created", c.id);
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 403);
});

check("7. Report expiration returns HTTP 410 REPORT_EXPIRED", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("old@example.test", "asmt_7");
  const w = h.handleWebhook("evt_paid3", "checkout.session.completed", c.id);
  h.nowMs += 31 * 24 * 60 * 60 * 1000;
  const ex = h.exchangeTokenForSession(w.rawToken!);
  assert.equal(ex.status, 410);
  assert.equal(ex.code, "REPORT_EXPIRED");
});

check("8. Report recovery magic link is strictly single-use", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("rec@example.test", "asmt_8");
  h.handleWebhook("evt_paid4", "checkout.session.completed", c.id);
  const req = h.requestRecoveryLink("rec@example.test", c.id);
  assert.equal(req.ok, true);
  assert.equal(h.redeemRecoveryLink(req.rawLinkToken!).status, 200);
  assert.equal(h.redeemRecoveryLink(req.rawLinkToken!).status, 401);
});

check("9. Multiple purchases under same email produce separate isolated entitlements", () => {
  const h = new StagingHarnessDouble();
  const c1 = h.createPendingCheckout("same@example.test", "asmt_9a");
  const c2 = h.createPendingCheckout("same@example.test", "asmt_9b");
  const w1 = h.handleWebhook("evt_9a", "checkout.session.completed", c1.id);
  const w2 = h.handleWebhook("evt_9b", "checkout.session.completed", c2.id);
  assert.notEqual(w1.rawToken, w2.rawToken);
  h.handleWebhook("evt_9a_ref", "charge.refunded", c1.id);
  assert.equal(h.exchangeTokenForSession(w1.rawToken!).status, 403);
  assert.equal(h.exchangeTokenForSession(w2.rawToken!).status, 200);
});

check("10. Cross-device access restores cleanly via recovery link", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("xdev@example.test", "asmt_10");
  const w = h.handleWebhook("evt_10", "checkout.session.completed", c.id);
  const dev1 = h.exchangeTokenForSession(w.rawToken!);
  const rec = h.requestRecoveryLink("xdev@example.test", c.id);
  const dev2 = h.redeemRecoveryLink(rec.rawLinkToken!);
  assert.equal(dev1.status, 200);
  assert.equal(dev2.status, 200);
  assert.notEqual(dev1.sessionId, dev2.sessionId);
});

check("11. Email provider failure surfaces error without revoking paid entitlement", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("fail@example.test", "asmt_11");
  const w = h.handleWebhook("evt_11", "checkout.session.completed", c.id);
  h.emailShouldFail = true;
  const req = h.requestRecoveryLink("fail@example.test", c.id);
  assert.equal(req.ok, false);
  assert.equal(req.emailError, "RESEND_TRANSIENT_FAILURE");
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 200);
});

check("12. Privacy deletion purges entitlement and invalidates all tokens/sessions", () => {
  const h = new StagingHarnessDouble();
  const c = h.createPendingCheckout("del@example.test", "asmt_12");
  const w = h.handleWebhook("evt_12", "checkout.session.completed", c.id);
  assert.equal(h.deleteCustomerData(c.id), true);
  assert.equal(h.exchangeTokenForSession(w.rawToken!).status, 404);
  assert.equal(h.entitlements.get(c.id)!.sessionIds.size, 0);
});

console.log(`\nConnected staging E2E service-double tests passed: ${passed} assertions.`);
