import React from "react";
import type { Metadata } from "next";
import Neo120DossierClient from "@/components/report/Neo120DossierClient";

export const metadata: Metadata = {
  title: "Psypher Deep Preview — Experimental 30-Facet IPIP-NEO-120 Dossier",
  robots: { index: false, follow: false },
};

export default function DeepPreviewPage() {
  return <Neo120DossierClient />;
}
