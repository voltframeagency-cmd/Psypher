# Psypher — QA Release Inventory

- **Updated:** 2026-12-19
- **Rule:** Never classify an untested route or flow as verified.

## Automated Local Verification Run (Wave 1)

| Check / Suite | Command | Result | Status |
|---|---|---|---|
| TypeScript Type Check | `npx tsc --noEmit` | Exit 0 (0 errors) | `VERIFIED_LOCAL` |
| ESLint Check | `npx eslint src` | 0 errors, 62 warnings | `VERIFIED_LOCAL` |
| Production Build | `npm run build` | Exit 0; 21/21 static routes generated; 0 lockfile warnings | `VERIFIED_LOCAL` |
| Scoring Regression | `npx tsx src/tests/scoring-validation.ts` | **66 passed, 0 failed** | `VERIFIED_LOCAL` |
| Security & Pricing Suite | `npx tsx src/tests/security-pricing-validation.ts` | **149 passed, 0 failed** | `VERIFIED_LOCAL` |
| Checkout & Recovery Integration | `npx tsx src/tests/checkout-recovery-integration.ts` | **13 passed, 0 failed** | `VERIFIED_LOCAL` |
| 15-Profile Personalization Matrix | `npx tsx src/tests/personalization-matrix.ts` | **21 passed, 0 failed** | `VERIFIED_LOCAL` |

## Untested / Pending Verification Matrix

| Area | Coverage Needed | Status |
|---|---|---|
| Live Staging Supabase Migration | Execute `20261218` + `20261219` SQL, verify RLS & RPC | `NOT_STARTED` |
| Live Stripe Test-Mode E2E | Real `cs_test_` checkout, cancel, delayed payment, duplicate webhook, refund via Stripe CLI | `NOT_STARTED` |
| Live Resend Test Delivery | Send magic-link & multi-dossier recovery emails to controlled test inbox | `NOT_STARTED` |
| Cross-Browser Automation | Playwright across Chromium, Firefox, WebKit | `NOT_STARTED` |
| Responsive Viewports | 360px, 390px, 430px, 768px, 1024px, 1280px, 1440px, 1920px | `NOT_STARTED` |
| Real Physical Mobile Devices | iOS Safari & Android Chrome (distinct from desktop emulation) | `NOT_STARTED` |
| Accessibility Audit | Keyboard navigation, contrast, screen reader labels, Lighthouse A11y ≥ 95 | `NOT_STARTED` |
| Performance Audit | LCP < 2.5s, INP < 200ms, CLS < 0.1, `neural_sequence` mobile weight | `NOT_STARTED` |
| Print & PDF Report Export | Visual check across multi-page report print stylesheet | `NOT_STARTED` |
| Browser Back/Refresh & Offline Recovery | Assessment interruption & network drop scenarios | `NOT_STARTED` |
| Localization E2E | Complete Spanish flow with zero English leakage | `NOT_STARTED` |
