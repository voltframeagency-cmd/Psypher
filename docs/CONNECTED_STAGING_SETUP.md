# Psypher — Connected Staging Setup & Verification Checklist

- **Updated:** 2026-12-20 (Wave 4A)
- **Live Payments Policy:** **DISABLED** (`PSYPHER_ALLOW_LIVE_STRIPE` unset; `sk_live_` keys rejected at startup).
- **Security Rule:** NEVER paste actual secret keys into Git, markdown docs, screenshots, or client-side `NEXT_PUBLIC_*` env vars.

---

## 1. Status Separation Matrix

| Integration | Code Status | Local Service-Double Verification | Connected Staging | External Blocker |
|---|---|---|---|---|
| **Supabase Staging DB & RLS** | `IMPLEMENTED` | `VERIFIED_LOCAL` | `BLOCKED_EXTERNAL` | Founder staging project URL + service key |
| **SQL Migrations (`20261218` + `20261219`)** | `IMPLEMENTED` | `VERIFIED_LOCAL` | `BLOCKED_EXTERNAL` | Apply on Supabase staging instance |
| **Stripe Test Mode (`sk_test_`)** | `IMPLEMENTED` | `VERIFIED_LOCAL` (12/12 scenarios) | `BLOCKED_EXTERNAL` | Founder `sk_test_` + webhook signing secret |
| **Resend Transactional Email** | `IMPLEMENTED` | `VERIFIED_LOCAL` (stub adapter) | `BLOCKED_EXTERNAL` | Verified staging sender domain + API key |
| **HttpOnly Session & Report Token Auth** | `IMPLEMENTED` | `VERIFIED_LOCAL` | `BLOCKED_EXTERNAL` | Provision `PSYPHER_SESSION_SECRET` (32+ bytes) |
| **Live Stripe (`sk_live_`)** | `BLOCKED_EXTERNAL` | Blocked by guard | `NOT_STARTED` | Requires explicit founder launch sign-off |

---

## 2. Environment Variable Checklist

| Variable Name | Scope | Required For | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Client + Server) | Supabase client | Staging project HTTPS URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Client + Server) | Supabase client | Public anon key (RLS enforced) |
| `SUPABASE_SERVICE_ROLE_KEY` | **SERVER-ONLY** | Server DB persistence & RPCs | Never expose to client or logs |
| `PSYPHER_SESSION_SECRET` | **SERVER-ONLY** | HttpOnly session cookie HMAC | Generate with `openssl rand -hex 32` |
| `STRIPE_SECRET_KEY` | **SERVER-ONLY** | Checkout & refunds | **Must start with `sk_test_`** in staging |
| `STRIPE_WEBHOOK_SECRET` | **SERVER-ONLY** | Webhook signature verification | From Stripe CLI or staging endpoint (`whsec_...`) |
| `RESEND_API_KEY` | **SERVER-ONLY** | Magic-link recovery delivery | Staging-scoped API key |
| `PSYPHER_EMAIL_FROM` | **SERVER-ONLY** | Sender address | Verified staging domain (e.g. `no-reply@staging.<domain>`) |
| `NEXT_PUBLIC_PSYPHER_PRICING_PROFILE` | Public | Configurable pricing | Currently `candidate_d_29_39` (undecided commercial offer) |
| `PSYPHER_ENABLE_INTERNAL_TOOLS` | **SERVER-ONLY** | Internal QA comparator | Leave **unset** in customer-facing staging/prod |
| `NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL` | Public | Dev-only modular workbench | Leave **unset** in production |
| `PSYPHER_ALLOW_LIVE_STRIPE` | **SERVER-ONLY** | Live payment kill-switch | Leave **unset** until founder authorizes launch |

---

## 3. Supabase Migration Order

Apply in strict chronological order inside the Supabase SQL Editor or CLI (`supabase db push`):

1. Base schema tables (assessments, report entitlements, webhook events, recovery links, rate-limit bucket).
2. `20261218*` migration (high-entropy SHA-256 token digests, expiration timestamp, revocation flag, RLS lockdown).
3. `20261219*` migration (idempotent webhook event uniqueness constraint, persistent rate-limit RPC, deletion cascade).

**Expected Check:** Anonymous key CANNOT select another user's assessment or entitlement row; service-role key performs writes exclusively via API routes.

---

## 4. Stripe Test-Mode Webhook Events

Register staging endpoint `https://<staging-host>/api/webhook/stripe` for these exact events:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`
- `charge.refunded`
- `charge.dispute.created`

Local forwarding test command (after founder supplies `sk_test_` CLI auth):
`stripe listen --forward-to http://localhost:3000/api/webhook/stripe`

---

## 5. Controlled Test Recipients & 12-Scenario Staging Acceptance Matrix

Configure 2–3 founder-owned test email inboxes (never send to real customers during staging):

1. Standard purchase → token issuance → HttpOnly session
2. Delayed async payment (`unpaid` → `async_payment_succeeded`)
3. Payment cancellation (`checkout.session.expired`)
4. Duplicate webhook replay → idempotent no-op
5. Refund (`charge.refunded`) → immediate `403`/revoked access
6. Dispute (`charge.dispute.created`) → immediate `403`/revoked access
7. Report expiration (`expires_at < now`) → HTTP `410 REPORT_EXPIRED` UI
8. Report recovery → one-time magic link issued, redeemed once, second reuse rejected
9. Multiple purchases under same email → distinct isolated tokens & sessions
10. Cross-device access → recovery link restores session cleanly on second browser
11. Email delivery failure → entitlement preserved safely, failure surfaced without leaking token in logs
12. Data deletion (`POST /api/privacy/delete`) → assessment purged, tokens & sessions revoked

*(All 12 scenarios are verified locally via deterministic service doubles in `src/tests/staging-e2e-scenarios.ts`.)*
