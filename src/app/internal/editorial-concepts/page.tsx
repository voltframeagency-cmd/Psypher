import type { Metadata } from "next";
import EditorialConceptsClient from "@/components/internal/EditorialConceptsClient";

export const metadata: Metadata = {
  title: "Psypher Editorial Concepts (Internal Review)",
  robots: { index: false, follow: false },
};

export default function EditorialConceptsPage() {
  return <EditorialConceptsClient />;
}
