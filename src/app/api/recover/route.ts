import { handleRecover } from "@/lib/api/recover-handler";

export async function POST(req: Request) {
  return handleRecover(req);
}
