import { handleCheckoutVerify } from "@/lib/api/checkout-handler";

export async function GET(req: Request) {
  return handleCheckoutVerify(req);
}
