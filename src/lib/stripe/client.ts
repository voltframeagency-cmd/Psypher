import Stripe from "stripe";

const rawStripeKey = process.env.STRIPE_SECRET_KEY;

/**
 * Detects whether a Stripe secret key belongs to live mode.
 * Live charges are strictly blocked unless PSYPHER_ALLOW_LIVE_STRIPE === "true".
 */
export function isLiveStripeKey(key?: string | null): boolean {
  if (!key || typeof key !== "string") return false;
  const trimmed = key.trim();
  return trimmed.startsWith("sk_live_") || trimmed.startsWith("rk_live_");
}

export function isStripeConfigured(): boolean {
  if (!rawStripeKey || rawStripeKey.includes("placeholder")) {
    return false;
  }
  if (
    isLiveStripeKey(rawStripeKey) &&
    process.env.PSYPHER_ALLOW_LIVE_STRIPE !== "true"
  ) {
    console.error(
      "[Psypher SAFETY] Live Stripe key detected while PSYPHER_ALLOW_LIVE_STRIPE !== 'true'. Blocking live checkout."
    );
    return false;
  }
  return true;
}

const stripeKey =
  isStripeConfigured() && rawStripeKey
    ? rawStripeKey
    : "sk_test_placeholder_key_for_build_purposes";

if (!isStripeConfigured()) {
  console.warn(
    "[Psypher] Missing or disabled STRIPE_SECRET_KEY (test mode required). Checkout endpoints will return 503."
  );
}

export const stripe = new Stripe(stripeKey, {
  apiVersion: "2026-03-25.dahlia",
  typescript: true,
});
