import fs from "node:fs";
import path from "node:path";
import { scoreIpipNeo120Facets } from "@/lib/psychology/modular/engine";
import {
  buildIpipNeo120Report,
  buildMatchedFacetResponses,
  buildPersonaNeo120Report,
} from "@/lib/psychology/modular/neo120-report";

const BASE_NEUTRAL: Record<string, number> = {
  N1: 50, N2: 50, N3: 50, N4: 50, N5: 50, N6: 50,
  E1: 50, E2: 50, E3: 50, E4: 50, E5: 50, E6: 50,
  O1: 50, O2: 50, O3: 50, O4: 50, O5: 50, O6: 50,
  A1: 50, A2: 50, A3: 50, A4: 50, A5: 50, A6: 50,
  C1: 50, C2: 50, C3: 50, C4: 50, C5: 50, C6: 50,
};

function makeCustom(scores: Record<string, number>, locale: "en" | "es") {
  const snapshot = scoreIpipNeo120Facets(buildMatchedFacetResponses(scores));
  return buildIpipNeo120Report(snapshot, locale);
}

const dossiers = [
  {
    title: "Dossier 1 — Customer A (Conscientiousness 58/100 · Ambition Without Structure · EN)",
    report: makeCustom({ ...BASE_NEUTRAL, C1: 88, C2: 25, C3: 50, C4: 94, C5: 63, C6: 31 }, "en"),
  },
  {
    title: "Dossier 2 — Customer B (Conscientiousness 58/100 · Structure Without Urgency · EN)",
    report: makeCustom({ ...BASE_NEUTRAL, C1: 50, C2: 94, C3: 81, C4: 31, C5: 56, C6: 38 }, "en"),
  },
  {
    title: "Dossier 3 — Warm Connector (Extraversion 79/100 · EN)",
    report: buildPersonaNeo120Report("warm-connector", "en").report,
  },
  {
    title: "Dossier 4 — Assertive Driver (Extraversion 79/100 · EN)",
    report: buildPersonaNeo120Report("assertive-driver", "en").report,
  },
  {
    title: "Dossier 5 — Analytical Sentinel (Low Extraversion / High Intellect & Cautiousness · EN)",
    report: buildPersonaNeo120Report("analytical-sentinel", "en").report,
  },
  {
    title: "Dossier 6 — Balanced Flat-Facet Stress Profile (All 30 Facets = 50/100 · EN)",
    report: makeCustom({ ...BASE_NEUTRAL }, "en"),
  },
  {
    title: "Dossier 7 — Full Spanish Dossier (Customer A + Caring Challenger · ES)",
    report: makeCustom(
      { ...BASE_NEUTRAL, C1: 88, C2: 25, C3: 50, C4: 94, C5: 63, C6: 31, A3: 88, A6: 88, A4: 25 },
      "es"
    ),
  },
];

const lines: string[] = [
  "# Psypher Wave 5D — Seven Live-Generated Sample Dossiers",
  "",
  "- **Generated directly by:** `npx tsx scripts/generate-wave5d-sample-dossiers.ts`",
  "- **Engine:** `neo120-exp-3.0.0` (experimental IPIP-NEO-120; isolated from production 54-item `scoring.ts`)",
  "- **Note:** All profiles below are **synthetic editorial examples**, unedited raw engine output for founder & blind editorial review.",
  "",
];

for (const d of dossiers) {
  const r = d.report;
  lines.push("---", "", `## ${d.title}`, "");
  lines.push(`- **Report ID:** \`${r.commissionedCover.reportId}\``);
  lines.push(`- **Editorial Cover:** *${r.commissionedCover.editorialTitle}* — ${r.commissionedCover.subtitle}`);
  lines.push(`- **Cover Sculpture:** \`${r.commissionedCover.sculpture.src}\` (${r.commissionedCover.sculpture.assetOrigin})`);
  lines.push(`- **Opening Observation:** ${r.commissionedCover.openingObservation}`);
  lines.push(`- **Executive Summary:** ${r.executiveSummary}`);
  lines.push("", "### Layer 01–03 — Domain Scores & Within-Domain Patterns", "");
  lines.push("| Domain | Score | Spread | Class | Pattern ID | Headline |", "|---|---:|---:|---|---|---|");
  for (const p of r.withinDomainPatterns) {
    lines.push(`| ${p.domainLabel} | ${p.domainScore}/100 | ${p.spread ?? "—"} | ${p.spreadClass} | \`${p.patternId}\` | ${p.headline} |`);
  }
  lines.push("", "### Spotlight Pattern Deep Dive", "");
  const featured =
    r.withinDomainPatterns.find((p) => p.spreadClass === "divergent") ?? r.withinDomainPatterns[0];
  lines.push(`**${featured.domainLabel} — ${featured.eyebrow}**`);
  lines.push(`- *What it suggests:* ${featured.whatPatternSuggests}`);
  lines.push(`- *Everyday expression:* ${featured.everydayManifestation}`);
  lines.push(`- *When advantageous:* ${featured.whenAdvantageous}`);
  lines.push(`- *When costly:* ${featured.whenCostly}`);
  lines.push(`- *Reflection question:* *${featured.reflectionQuestion}*`);
  lines.push(`- *Evidence & connection:* ${featured.connectionRationale}`);
  lines.push(`- *Limitation:* ${featured.limitationNote}`);
  lines.push("", "### Layer 04 — Cross-Domain Interactions", "");
  for (const inter of r.mixedTraitInteractions.slice(0, 3)) {
    lines.push(`- **${inter.title}:** ${inter.observation} *(Advantage: ${inter.whenAdvantageous} / Cost: ${inter.whenCostly})*`);
  }
  lines.push("", "### Layer 05 — Contextual Expression", "");
  for (const key of ["work", "relationships", "decisions"] as const) {
    const c = r.contextualExpression[key];
    lines.push(`- **${c.label} — ${c.headline}:** ${c.patternSuggestion}`);
  }
  lines.push("", "### Layer 06 — Top Recommended Experiments", "");
  for (const exp of r.developmentPlaybook.slice(0, 2)) {
    lines.push(`- **${exp.title}** (\`${exp.id}\`) — *Obstacle:* ${exp.obstacleMatched}`);
    lines.push(`  - *Rationale:* ${exp.selectionRationale ?? "—"}`);
    lines.push(`  - *Trigger:* ${exp.triggerCue}`);
    lines.push(`  - *Action:* ${exp.activity}`);
  }
  lines.push("");
}

const outPath = path.join(process.cwd(), "docs", "samples", "WAVE5D_SEVEN_SAMPLE_DOSSIERS.md");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Generated 7 sample dossiers -> ${outPath} (${lines.length} lines)`);
