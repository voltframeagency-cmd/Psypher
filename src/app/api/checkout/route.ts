import { handleCheckoutCreate } from "@/lib/api/checkout-handler";

export async function POST(req: Request) {
  return handleCheckoutCreate(req);
}
