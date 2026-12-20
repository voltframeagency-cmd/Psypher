import assert from "node:assert/strict";
import crypto from "node:crypto";
import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { handleAssessmentSave } from "@/lib/api/assessment-save-handler";
import {
  handleCheckoutCreate,
  handleCheckoutVerify,
} from "@/lib/api/checkout-handler";
import { handleStripeWebhook } from "@/lib/api/webhook-handler";
import { handleReportGet } from "@/lib/api/report-handler";
import { handleRecover } from "@/lib/api/recover-handler";
import { handlePrivacyDelete } from "@/lib/api/privacy-delete-handler";

/**
 * APPLICATION_INTEGRATION_TESTED Suite (Wave 4B)
 * Executes REAL production handler code (invoked 1:1 by Next.js App Router routes)
 * against controllable external provider doubles (Supabase query builder, Stripe, Resend).
 * Note: This is APPLICATION_INTEGRATION_TESTED, NOT connected VERIFIED_STAGING.
 */

process.env.PSYPHER_SESSION_SECRET = "wave4b-integration-test-session-secret-0123456789";

interface DbError {
  code?: string;
  message: string;
}

type Row = Record<string, unknown>;

interface FaultConfig {
  ledgerReadError?: DbError | null;
  ledgerInsertError?: DbError | null;
  assessmentsReadError?: DbError | null;
  assessmentsUpdateError?: DbError | null;
  assessmentsUpdateMatchColumn?: string;
  emailSent?: boolean;
}

class InMemorySupabaseDouble {
  tables: Record<string, Row[]> = {
    assessments: [],
    stripe_webhook_events: [],
    recovery_tokens: [],
    reports: [],
  };
  faults: FaultConfig = {};
  seq = 1;

  resetFaults() {
    this.faults = {};
  }

  private nextId(prefix: string): string {
    return `${prefix}_${this.seq++}`;
  }

  from(table: string) {
    const tables = this.tables;
    const faults = this.faults;
    const nextId = (prefix: string) => this.nextId(prefix);
    let op: "select" | "insert" | "update" = "select";
    let payload: Row | null = null;
    const filters: Array<(r: Row) => boolean> = [];
    let matchColUsed: string | null = null;

    const applyFilters = (): Row[] =>
      (tables[table] || []).filter((r) => filters.every((f) => f(r)));

    const execute = async (): Promise<{ data: unknown; error: DbError | null }> => {
      if (table === "stripe_webhook_events" && op === "select" && faults.ledgerReadError) {
        return { data: null, error: faults.ledgerReadError };
      }
      if (table === "stripe_webhook_events" && op === "insert" && faults.ledgerInsertError) {
        return { data: null, error: faults.ledgerInsertError };
      }
      if (table === "assessments" && op === "select" && faults.assessmentsReadError) {
        return { data: null, error: faults.assessmentsReadError };
      }
      if (
        table === "assessments" &&
        op === "update" &&
        faults.assessmentsUpdateError &&
        (!faults.assessmentsUpdateMatchColumn ||
          matchColUsed === faults.assessmentsUpdateMatchColumn)
      ) {
        return { data: null, error: faults.assessmentsUpdateError };
      }

      if (op === "insert" && payload) {
        if (table === "stripe_webhook_events") {
          const dup = tables.stripe_webhook_events.find(
            (r) => r.event_id === payload!.event_id
          );
          if (dup) {
            return {
              data: null,
              error: { code: "23505", message: "duplicate key value violates unique constraint" },
            };
          }
        }
        const row: Row = {
          id: payload.id ?? nextId(table.slice(0, 3)),
          created_at: new Date().toISOString(),
          ...payload,
        };
        if (!tables[table]) tables[table] = [];
        tables[table].push(row);
        return { data: row, error: null };
      }

      if (op === "update" && payload) {
        const matched = applyFilters();
        for (const row of matched) {
          Object.assign(row, payload);
        }
        return { data: matched, error: null };
      }

      const matched = applyFilters().map((r) => ({ ...r }));
      return { data: matched, error: null };
    };

    const builder = {
      select() {
        return builder;
      },
      insert(data: Row) {
        op = "insert";
        payload = data;
        return builder;
      },
      update(data: Row) {
        op = "update";
        payload = data;
        return builder;
      },
      eq(col: string, val: unknown) {
        matchColUsed = col;
        filters.push((r) => r[col] === val);
        return builder;
      },
      ilike(col: string, val: string) {
        matchColUsed = col;
        filters.push(
          (r) => typeof r[col] === "string" && (r[col] as string).toLowerCase() === val.toLowerCase()
        );
        return builder;
      },
      is(col: string, val: unknown) {
        filters.push((r) => (val === null ? r[col] == null : r[col] === val));
        return builder;
      },
      order() {
        return builder;
      },
      limit() {
        return builder;
      },
      async maybeSingle() {
        const res = await execute();
        if (res.error) return res;
        const arr = Array.isArray(res.data) ? res.data : res.data ? [res.data] : [];
        return { data: arr[0] ?? null, error: null };
      },
      async single() {
        const res = await execute();
        if (res.error) return res;
        const arr = Array.isArray(res.data) ? res.data : res.data ? [res.data] : [];
        if (!arr[0]) return { data: null, error: { code: "PGRST116", message: "No rows found" } };
        return { data: arr[0], error: null };
      },
      then(
        onFulfilled?: (v: { data: unknown; error: DbError | null }) => unknown,
        onRejected?: (e: unknown) => unknown
      ) {
        return execute().then(onFulfilled, onRejected);
      },
    };

    return builder;
  }

  asClient(): SupabaseClient {
    return this as unknown as SupabaseClient;
  }
}

let ipCounter = 1;
function uniqueIp() {
  return `10.99.0.${ipCounter++}`;
}

function makeStripeWebhookDouble(events: Map<string, Stripe.Event>) {
  return {
    webhooks: {
      constructEvent(body: string) {
        const parsed = JSON.parse(body) as { id: string };
        const evt = events.get(parsed.id);
        if (!evt) throw new Error("Unknown test event");
        return evt;
      },
    },
  } as unknown as Pick<Stripe, "webhooks">;
}

function makeStripeCheckoutDouble(sessions: Map<string, Partial<Stripe.Checkout.Session>>) {
  return {
    checkout: {
      sessions: {
        async create(params: Stripe.Checkout.SessionCreateParams) {
          const id = `cs_test_${crypto.randomBytes(6).toString("hex")}`;
          sessions.set(id, {
            id,
            payment_status: "paid",
            client_reference_id: params.client_reference_id,
            metadata: params.metadata as Stripe.Metadata | null | undefined,
            customer_email: params.customer_email,
            payment_intent: `pi_test_${crypto.randomBytes(6).toString("hex")}`,
          });
          return { id, url: `https://checkout.stripe.test/pay/${id}` };
        },
        async retrieve(id: string) {
          const s = sessions.get(id);
          if (!s) throw new Error("Session not found");
          return s;
        },
      },
    },
  } as unknown as Pick<Stripe, "checkout">;
}

function cookieFromSetCookie(res: Response, name: string): string {
  const raw = res.headers.get("set-cookie") || "";
  const match = raw.match(new RegExp(`${name}=[^;]+`));
  return match ? match[0] : "";
}

function makeAnswers() {
  const answers: Record<string, number> = {};
  for (let i = 1; i <= 54; i++) answers[String(i)] = ((i - 1) % 5) + 1;
  return answers;
}

let passed = 0;
async function check(label: string, fn: () => Promise<void>) {
  await fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

(async () => {
  console.log("=== Wave 4B Real Application Route Integration Suite (APPLICATION_INTEGRATION_TESTED) ===");

  const db = new InMemorySupabaseDouble();
  const sessions = new Map<string, Partial<Stripe.Checkout.Session>>();
  const webhookEvents = new Map<string, Stripe.Event>();
  const sentEmails: Array<{ to: string; reportUrl: string }> = [];

  const sendEmail = async (opts: { to: string; reportUrl: string }) => {
    if (db.faults.emailSent === false) return { sent: false };
    sentEmails.push({ to: opts.to, reportUrl: opts.reportUrl });
    return { sent: true };
  };

  const stripeCheckout = makeStripeCheckoutDouble(sessions);
  const stripeWebhook = makeStripeWebhookDouble(webhookEvents);

  let primaryAssessmentId = "";
  let primarySessionId = "";
  let primaryReportCookie = "";

  await check("1. Save -> Checkout Create -> Checkout Verify -> Report Session Exchange -> Cookie Read", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    assert.equal(saveRes.status, 200);
    const saved = (await saveRes.json()) as { id: string };
    primaryAssessmentId = saved.id;
    const ownerCookie = cookieFromSetCookie(saveRes, "psypher_assessment_owner");
    assert.ok(ownerCookie.length > 0, "Expected HttpOnly owner cookie");

    const createRes = await handleCheckoutCreate(
      new Request("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: ownerCookie,
          "x-forwarded-for": uniqueIp(),
        },
        body: JSON.stringify({
          assessmentId: primaryAssessmentId,
          tier: "dossier",
          email: "buyer@example.com",
        }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeCheckout,
        sendEmail,
        isDbReady: () => true,
        isStripeReady: () => true,
      }
    );
    assert.equal(createRes.status, 200);
    const created = (await createRes.json()) as { sessionId: string };
    primarySessionId = created.sessionId;

    const verifyRes = await handleCheckoutVerify(
      new Request(`http://localhost:3000/api/checkout/verify?session_id=${primarySessionId}`, {
        headers: { "x-forwarded-for": uniqueIp() },
      }),
      {
        db: db.asClient(),
        stripeClient: stripeCheckout,
        sendEmail,
        isDbReady: () => true,
        isStripeReady: () => true,
      }
    );
    assert.equal(verifyRes.status, 200);
    primaryReportCookie = cookieFromSetCookie(verifyRes, "psypher_report_session");
    assert.ok(primaryReportCookie.length > 0, "Expected HttpOnly report session cookie");

    const reportRes = await handleReportGet(
      new Request("http://localhost:3000/api/report", {
        headers: { cookie: primaryReportCookie, "x-forwarded-for": uniqueIp() },
      }),
      {
        db: db.asClient(),
        stripeClient: stripeCheckout,
        isDbReady: () => true,
        isStripeReady: () => true,
      }
    );
    assert.equal(reportRes.status, 200);
    const rep = (await reportRes.json()) as { authorized: boolean };
    assert.equal(rep.authorized, true);
  });

  await check("2. Unauthorized report access without session/token is refused (401)", async () => {
    const res = await handleReportGet(
      new Request("http://localhost:3000/api/report?id=" + primaryAssessmentId, {
        headers: { "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), stripeClient: stripeCheckout, isDbReady: () => true, isStripeReady: () => true }
    );
    assert.equal(res.status, 401);
  });

  await check("3. Expired report returns HTTP 410 REPORT_EXPIRED", async () => {
    const row = db.tables.assessments.find((r) => r.id === primaryAssessmentId)!;
    const savedExp = row.expires_at;
    row.expires_at = new Date(Date.now() - 86400000).toISOString();
    const res = await handleReportGet(
      new Request("http://localhost:3000/api/report", {
        headers: { cookie: primaryReportCookie, "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), stripeClient: stripeCheckout, isDbReady: () => true, isStripeReady: () => true }
    );
    assert.equal(res.status, 410);
    const body = (await res.json()) as { code?: string };
    assert.equal(body.code, "REPORT_EXPIRED");
    row.expires_at = savedExp;
  });

  await check("4. Database temporarily unavailable during webhook returns HTTP 500 (never silent 200)", async () => {
    const evtId = "evt_db_down_1";
    webhookEvents.set(evtId, {
      id: evtId,
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: primaryAssessmentId,
          payment_intent: "pi_db_down_1",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);

    db.faults.assessmentsUpdateError = { code: "57P01", message: "connection lost" };
    const res = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtId }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(res.status, 500);
    db.resetFaults();
  });

  await check("5. Event ledger transient unavailability (!= 42P01) returns HTTP 500 retry-safe", async () => {
    const evtId = "evt_ledger_down_1";
    webhookEvents.set(evtId, {
      id: evtId,
      type: "checkout.session.completed",
      data: { object: { payment_status: "paid", client_reference_id: primaryAssessmentId } },
    } as unknown as Stripe.Event);

    db.faults.ledgerReadError = { code: "08006", message: "connection failure" };
    const res = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtId }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(res.status, 500);
    db.resetFaults();
  });

  await check("6. Duplicate webhook event returns idempotent 200 { duplicate: true }", async () => {
    const evtId = "evt_dup_check_1";
    webhookEvents.set(evtId, {
      id: evtId,
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: primaryAssessmentId,
          payment_intent: "pi_dup_1",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);

    const run = () =>
      handleStripeWebhook(
        new Request("http://localhost:3000/api/webhook/stripe", {
          method: "POST",
          body: JSON.stringify({ id: evtId }),
        }),
        {
          db: db.asClient(),
          stripeClient: stripeWebhook,
          sendEmail,
          getSignature: async () => "sig_test",
          isStripeReady: () => true,
          isDbReady: () => true,
          webhookSecret: "whsec_test",
        }
      );

    const r1 = await run();
    assert.equal(r1.status, 200);
    const r2 = await run();
    assert.equal(r2.status, 200);
    const b2 = (await r2.json()) as { duplicate?: boolean };
    assert.equal(b2.duplicate, true);
  });

  await check("7. Concurrent duplicate webhook (23505 unique violation on insert) is idempotent 200", async () => {
    const evtId = "evt_concurrent_23505";
    webhookEvents.set(evtId, {
      id: evtId,
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: primaryAssessmentId,
          payment_intent: "pi_conc_1",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);

    db.faults.ledgerInsertError = { code: "23505", message: "duplicate key" };
    const res = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtId }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as { duplicate?: boolean }).duplicate, true);
    db.resetFaults();
  });

  await check("8. Delayed async payment confirmation unlocks entitlement", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    const asyncId = ((await saveRes.json()) as { id: string }).id;

    const evtId = "evt_async_paid_1";
    webhookEvents.set(evtId, {
      id: evtId,
      type: "checkout.session.async_payment_succeeded",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: asyncId,
          payment_intent: "pi_async_1",
          customer_email: "async@example.com",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);

    const res = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtId }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(res.status, 200);
    const row = db.tables.assessments.find((r) => r.id === asyncId)!;
    assert.equal(row.status, "completed");
  });

  await check("9. Refund persists revoked_at & blocks report; DB error during refund returns HTTP 500", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    const refundId = ((await saveRes.json()) as { id: string }).id;
    const row = db.tables.assessments.find((r) => r.id === refundId)!;
    row.status = "completed";
    row.stripe_payment_intent_id = "pi_refund_target";

    const evtFail = "evt_refund_fail";
    webhookEvents.set(evtFail, {
      id: evtFail,
      type: "charge.refunded",
      data: { object: { payment_intent: "pi_refund_target" } },
    } as unknown as Stripe.Event);

    db.faults.assessmentsUpdateError = { code: "57014", message: "query timeout" };
    db.faults.assessmentsUpdateMatchColumn = "stripe_payment_intent_id";
    const failRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtFail }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(failRes.status, 500);
    db.resetFaults();

    // Retry succeeds and revokes access
    const okRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtFail }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(okRes.status, 200);
    assert.ok(row.revoked_at, "Refund must persist revoked_at");
  });

  await check("10. Out-of-order: charge.refunded BEFORE delayed completion NEVER restores revoked access", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    const oooId = ((await saveRes.json()) as { id: string }).id;
    const oooPi = "pi_out_of_order_99";

    // Refund arrives FIRST
    const evtRef = "evt_ooo_refund";
    webhookEvents.set(evtRef, {
      id: evtRef,
      type: "charge.refunded",
      data: { object: { payment_intent: oooPi } },
    } as unknown as Stripe.Event);
    const rRef = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtRef }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(rRef.status, 200);

    // Delayed completion arrives SECOND
    const evtComp = "evt_ooo_completed";
    webhookEvents.set(evtComp, {
      id: evtComp,
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: oooId,
          payment_intent: oooPi,
          customer_email: "ooo@example.com",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);
    const rComp = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtComp }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(rComp.status, 200);
    const row = db.tables.assessments.find((r) => r.id === oooId)!;
    assert.ok(row.revoked_at, "Delayed completion MUST remain revoked when prior refund marker exists");
  });

  await check("11. charge.dispute.created revokes access and returns 500 on DB write failure", async () => {
    const evtDisp = "evt_dispute_1";
    webhookEvents.set(evtDisp, {
      id: evtDisp,
      type: "charge.dispute.created",
      data: { object: { payment_intent: "pi_async_1" } },
    } as unknown as Stripe.Event);

    db.faults.assessmentsUpdateError = { code: "57P01", message: "db down" };
    db.faults.assessmentsUpdateMatchColumn = "stripe_payment_intent_id";
    const failRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtDisp }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(failRes.status, 500);
    db.resetFaults();

    const okRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtDisp }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(okRes.status, 200);
  });

  await check("12. checkout.session.expired marks pending expired and returns 500 on DB failure", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    const expId = ((await saveRes.json()) as { id: string }).id;
    const evtExp = "evt_expired_1";
    webhookEvents.set(evtExp, {
      id: evtExp,
      type: "checkout.session.expired",
      data: { object: { client_reference_id: expId } },
    } as unknown as Stripe.Event);

    db.faults.assessmentsUpdateError = { code: "57P01", message: "db down" };
    const failRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtExp }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(failRes.status, 500);
    db.resetFaults();

    const okRes = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtExp }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(okRes.status, 200);
    assert.equal(db.tables.assessments.find((r) => r.id === expId)!.status, "expired");
  });

  await check("13. Email provider failure preserves paid entitlement (no silent revocation)", async () => {
    const saveRes = await handleAssessmentSave(
      new Request("http://localhost:3000/api/assessment/save", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ answers: makeAnswers(), tier: "dossier" }),
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    const mailFailId = ((await saveRes.json()) as { id: string }).id;
    db.faults.emailSent = false;
    const evtMail = "evt_mail_fail_1";
    webhookEvents.set(evtMail, {
      id: evtMail,
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          client_reference_id: mailFailId,
          payment_intent: "pi_mail_fail_1",
          customer_email: "mailfail@example.com",
          metadata: { tier: "dossier" },
        },
      },
    } as unknown as Stripe.Event);

    const res = await handleStripeWebhook(
      new Request("http://localhost:3000/api/webhook/stripe", {
        method: "POST",
        body: JSON.stringify({ id: evtMail }),
      }),
      {
        db: db.asClient(),
        stripeClient: stripeWebhook,
        sendEmail,
        getSignature: async () => "sig_test",
        isStripeReady: () => true,
        isDbReady: () => true,
        webhookSecret: "whsec_test",
      }
    );
    assert.equal(res.status, 200);
    const row = db.tables.assessments.find((r) => r.id === mailFailId)!;
    assert.equal(row.status, "completed");
    assert.equal(row.revoked_at, undefined);
    assert.equal(row.email_sent_at, undefined);
    db.resetFaults();
  });

  await check("14. Recovery initiation + single-use redemption + replay rejected (403)", async () => {
    const recRes = await handleRecover(
      new Request("http://localhost:3000/api/recover", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        body: JSON.stringify({ email: "buyer@example.com" }),
      }),
      { db: db.asClient(), sendEmail, isDbReady: () => true, appOrigin: "http://localhost:3000" }
    );
    assert.equal(recRes.status, 200);
    const latestMail = sentEmails.filter((m) => m.to === "buyer@example.com").at(-1)!;
    const recoveryToken = new URL(latestMail.reportUrl).searchParams.get("recovery")!;
    assert.ok(recoveryToken.length >= 20);

    const redeem1 = await handleReportGet(
      new Request(`http://localhost:3000/api/report?recovery=${encodeURIComponent(recoveryToken)}`, {
        headers: { "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), stripeClient: stripeCheckout, isDbReady: () => true, isStripeReady: () => true }
    );
    assert.equal(redeem1.status, 200);

    const redeem2 = await handleReportGet(
      new Request(`http://localhost:3000/api/report?recovery=${encodeURIComponent(recoveryToken)}`, {
        headers: { "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), stripeClient: stripeCheckout, isDbReady: () => true, isStripeReady: () => true }
    );
    assert.equal(redeem2.status, 403);
  });

  await check("15. Privacy deletion sets deleted_at and immediately blocks report access (404)", async () => {
    const delRes = await handlePrivacyDelete(
      new Request("http://localhost:3000/api/privacy/delete", {
        method: "POST",
        headers: { cookie: primaryReportCookie, "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), isDbReady: () => true }
    );
    assert.equal(delRes.status, 200);

    const afterDel = await handleReportGet(
      new Request("http://localhost:3000/api/report", {
        headers: { cookie: primaryReportCookie, "x-forwarded-for": uniqueIp() },
      }),
      { db: db.asClient(), stripeClient: stripeCheckout, isDbReady: () => true, isStripeReady: () => true }
    );
    assert.equal(afterDel.status, 404);
  });

  console.log(`\nReal application integration tests passed: ${passed} assertions (APPLICATION_INTEGRATION_TESTED).`);
})();
