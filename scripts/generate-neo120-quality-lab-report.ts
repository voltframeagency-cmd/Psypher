import fs from "node:fs";
import path from "node:path";
import {
  runNeo120MutationTests,
  runNeo120QualityLab,
} from "@/lib/psychology/neo120-quality-lab";

const lab = runNeo120QualityLab();
const mutations = runNeo120MutationTests();
const caught = mutations.filter((m) => m.detected).length;

const md = `# IPIP-NEO-120 Quality Laboratory V2 Report

- **Generated:** ${new Date().toISOString()}
- **Profiles Audited:** **${lab.totalProfiles}** deterministic 120-item profiles across **9** strata
- **Full EN Reports Audited:** **${lab.enReportsAudited}**
- **Full ES Reports Audited:** **${lab.esReportsAudited}**
- **Scope Disclaimer:** This laboratory verifies **software determinism, evidence traceability, numerical integrity, localization hygiene, and mutation detection**. It does **NOT** establish empirical psychometric validity (internal reliability, test-retest stability, or real-cohort norms).

## 1. Stratum Coverage

| Stratum | Profiles |
|---|---:|
${Object.entries(lab.stratumCounts)
  .map(([k, v]) => `| \`${k}\` | ${v} |`)
  .join("\n")}

## 2. Full-Report Audit Metrics (Domains + 30 Facets + Interactions + Playbook)

| Check | Result |
|---|---|
| Broad numerical tokens scanned (\`%\`, \`/100\`, spreads, decimals, ratios, ranges) | **${lab.numericalTokensAudited.toLocaleString()}** |
| Unrecognized numerical tokens | **${lab.unrecognizedTokens}** |
| Balanced-band misclassifications | **${lab.balancedMisclassifications}** |
| Missing \`EvidenceReference\` entries | **${lab.missingEvidenceCount}** |
| Unavailable values presented as measured | **${lab.unavailableAsMeasuredCount}** |
| Unsupported population-relative claims (EN) | **${lab.populationClaimHits}** |
| Cross-language EN leaks inside ES reports | **${lab.crossLanguageLeaks}** |
| Out-of-range / invalid score transformations | **${lab.invalidReverseOrTransformHits}** |

## 3. 9-Case Mutation Testing Proof

| Mutation Case | Detected | Evidence |
|---|---|---|
${mutations.map((m) => `| \`${m.name}\` | **${m.detected ? "YES" : "NO"}** | \`${m.evidence}\` |`).join("\n")}

**Overall Mutation Detection Rate:** **${caught}/${mutations.length}** (${Math.round((caught / mutations.length) * 100)}%)
`;

const outPath = path.join(process.cwd(), "docs", "NEO120_QUALITY_LAB.md");
fs.writeFileSync(outPath, md, "utf8");
console.log(
  `Wrote ${outPath} (${lab.totalProfiles} profiles, ${lab.numericalTokensAudited} numerical tokens, ${caught}/${mutations.length} mutations caught).`
);
