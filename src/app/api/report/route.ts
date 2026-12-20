import { handleReportGet, handleReportSignOut } from "@/lib/api/report-handler";

export async function GET(req: Request) {
  return handleReportGet(req);
}

export async function DELETE() {
  return handleReportSignOut();
}
