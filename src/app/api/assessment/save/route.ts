import { handleAssessmentSave } from "@/lib/api/assessment-save-handler";

export async function POST(req: Request) {
  return handleAssessmentSave(req);
}
