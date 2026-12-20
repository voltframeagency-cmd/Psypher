import { handlePrivacyDelete } from "@/lib/api/privacy-delete-handler";

export async function POST(req: Request) {
  return handlePrivacyDelete(req);
}
