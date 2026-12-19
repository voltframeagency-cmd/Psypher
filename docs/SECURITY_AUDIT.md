# Psypher — Security Audit (Wave 1)

- **Updated:** 2026-12-19
- **Scope:** Application-level auth, credentials, cookies, webhooks, RLS, headers, input validation.

## Implemented Controls

1. **Credential Separation & Hashing (`src/lib/security/keys.ts`)**
   - Cosmetic codes (`VRTX-88`, 712 combos) explicitly rejected on `/api/unlock` with HTTP `403`.
   - Access tokens & one-time recovery tokens use `crypto.randomBytes(32).toString("base64url")` (256-bit entropy).
   - Full 64-char SHA-256 hex digest (`hashCredential`) stored in `access_token_hash` and `recovery_tokens.token_hash`.
2. **Signed HttpOnly Session & Ownership Cookies (`src/lib/security/session.ts`)**
   - HMAC-SHA256 with `crypto.timingSafeEqual`.
   - `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production.
   - `psypher_report_session` replaces URL tokens on `/report`; `psypher_assessment_owner` binds `/api/assessment/save` to `/api/checkout`.
   - `DELETE /api/report` provides explicit shared-device sign-out.
   - Production fails closed if neither `PSYPHER_SESSION_SECRET` nor `SUPABASE_SERVICE_ROLE_KEY` is present.
3. **Request Limits & Schema Validation (`src/lib/security/validation.ts`)**
   - 64 KB default body cap (`413`), strict Likert (`1..5`) & question ID (`1..200`) validation, scenario key allowlist, email validation, 20k char text sample cap.
4. **Database & RLS (`supabase/migrations/20261219_production_hardening.sql`)**
   - Removes overly permissive `"Public profiles are viewable by everyone."` policy on `public.profiles`.
   - Enables RLS with zero public/anon policies on `recovery_tokens`, `stripe_webhook_events`, `rate_limits` (service-role only).
   - Restricts `check_rate_limit_persistent` RPC to `service_role`.
5. **Security & Indexing Headers (`next.config.ts`)**
   - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `HSTS`.
   - `X-Robots-Tag: noindex, nofollow, noarchive` on `/report`, `/unlock`, `/restore`, `/checkout`, `/api/*`.
6. **Billing Integrity**
   - Live Stripe keys blocked unless `PSYPHER_ALLOW_LIVE_STRIPE=true`.
   - Server-side price resolution, webhook signature verification, persistent `stripe_webhook_events` idempotency, immediate revocation (`revoked_at`) on `charge.refunded` and `charge.dispute.created`.

## Residual Risk Register

| Risk ID | Severity | Description | Mitigation Path |
|---|---|---|---|
| SEC-R1 | High | `20261218` + `20261219` migrations not yet executed against Supabase staging/prod | Run in staging first and verify RLS & backfill |
| SEC-R2 | Medium | In-memory rate limiter resets across serverless cold starts / instances | Wire `check_rate_limit_persistent` RPC or Upstash Redis before launch |
| SEC-R3 | Medium | Legacy plaintext `access_token` column still written for backward compatibility during transition | Drop plaintext reads/writes after backfill verified in staging |
| SEC-R4 | Low | No automated GDPR deletion endpoint (`POST /api/privacy/delete`) yet | Implement in Wave 2 alongside privacy policy |
| SEC-R5 | Low | `/api/checkout` accepts requests without `psypher_assessment_owner` cookie for legacy links (blocks only mismatched cookie) | Make owner cookie strictly required once all entry flows call `/api/assessment/save` |
| SEC-R6 | Low | No Content-Security-Policy (CSP) header yet | Author report-only CSP after verifying GSAP/OGL/Stripe inline needs |
