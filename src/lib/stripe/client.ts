import Stripe from "stripe";

const rawStripeKey = process.env.STRIPE_SECRET_KEY;

export function isStripeConfigured(): boolean {
  return Boolean(rawStripeKey && !rawStripeKey.includes("placeholder"));
}

const stripeKey = rawStripeKey || "sk_test_placeholder_key_for_build_purposes";

if (!isStripeConfigured()) {
  console.warn("[Psypher] Missing STRIPE_SECRET_KEY in environment. Checkout endpoints will return 503.");
}

export const stripe = new Stripe(stripeKey, {
  apiVersion: "2026-03-25.dahlia",
  typescript: true,
});
