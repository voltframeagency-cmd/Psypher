import { headers } from "next/headers";
import { handleStripeWebhook } from "@/lib/api/webhook-handler";

export async function POST(req: Request) {
  return handleStripeWebhook(req, {
    getSignature: async () => (await headers()).get("stripe-signature"),
  });
}
