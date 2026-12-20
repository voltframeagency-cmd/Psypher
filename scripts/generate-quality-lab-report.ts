import fs from "node:fs";
import path from "node:path";
import { runReportQualityLabAudit } from "../src/lib/psychology/quality-lab";

const audit = runReportQualityLabAudit(20261220);
const m = audit.metrics;
const nc = m.numericalCoverage;
const mt = m.mutationTesting;
const nd = m.neo120IdenticalDomainCheck;

const md = [
  "# Psypher Report Quality Laboratory — Wave 4A Audit (1,000 Profiles + Coverage + Mutations)",
  "",
  `> **Seed:** \`${audit.seed}\` · **Total Synthetic Profiles:** \`${audit.totalProfiles}\` · **Generated:** ${new Date().toISOString()}`,
  ">",
  "> **Scientific Caveat:** Synthetic fixture diversity tests software determinism, numerical traceability, contradiction detection, and recommendation branching. It **cannot** establish empirical psychometric validity, real-world population distributions, normative accuracy, or customer satisfaction.",
  "",
  "## 1. Corpus Composition (9 Strata)",
  "",
  "| Stratum | Count |",
  "|---|---:|",
  ...Object.entries(audit.stratumCounts).map(([k, v]) => `| \`${k}\` | ${v} |`),
  "",
  "## 2. Full Numerical Coverage Accounting & Evidence Integrity",
  "",
  "| Coverage Metric | Result |",
  "|---|---:|",
  `| Total displayed numerical claims scanned (\`\\d+%\`, \`\\d+/100\`) | **${nc.totalDisplayedNumericalClaims}** |`,
  `| Validated against authoritative report model | **${nc.validatedClaims}** |`,
  `| Explicitly allowlisted non-score instructional literals | **${nc.nonScoreLiterals}** |`,
  `| Unrecognized numerical claims (silent drop = forbidden) | **${nc.unrecognizedNumericalClaims}** |`,
  `| Mismatched numerical claims | **${nc.mismatchedClaims}** |`,
  `| Insights missing structured \`EvidenceReference\` | **${nc.missingEvidenceReferences}** |`,
  "",
  "## 3. Automated Quality Metrics",
  "",
  "| # | Metric | Measured Result |",
  "|---:|---|---|",
  `| 1 | Exact Sentence Repetition | ${m.exactSentenceRepetition.uniqueSentences} unique / ${m.exactSentenceRepetition.totalSentenceOccurrences} total occurrences (ratio: \`${m.exactSentenceRepetition.overallRepetitionRatio}\`) |`,
  `| 2 | Narrative Similarity (Opposing Pairs) | Mean Jaccard \`${m.narrativeSimilarity.opposingMeanJaccard}\`, Median \`${m.narrativeSimilarity.opposingMedianJaccard}\`, P95 \`${m.narrativeSimilarity.opposingP95Jaccard}\`, Max \`${m.narrativeSimilarity.opposingMaxJaccard}\` |`,
  `| 3 | Semantic Contradictions | **${m.contradictions.count}** |`,
  `| 4 | Unsupported Clinical / Legacy Claims | **${m.unsupportedClaims.count}** |`,
  `| 5 | Score-to-Narrative Pattern Consistency | **${m.scoreToNarrativeConsistency.matches}/${m.scoreToNarrativeConsistency.checksPerformed}** (\`${(m.scoreToNarrativeConsistency.matchRate * 100).toFixed(1)}%\`) |`,
  `| 6 | Missing-Data Handling | **${m.missingDataHandling.passed}/${m.missingDataHandling.profilesChecked}** passed |`,
  `| 7 | Deterministic Reproducibility | **${m.deterministicReproducibility.byteIdenticalPairs}/${m.deterministicReproducibility.pairsChecked}** byte-identical pairs |`,
  `| 8 | Recommendation Diversity | **${m.recommendationDiversity.uniquePlaybookItems}** unique playbook items, **${m.recommendationDiversity.uniqueExperiments}** interaction experiments, **${m.recommendationDiversity.uniqueStructuredExperiments}** 6-field structured experiments |`,
  `| 9 | Trait Interaction Coverage | **${m.traitInteractionCoverage.distinctRuleIds}** distinct interaction rules fired |`,
  `| 10 | EN/ES Parity (100 stratified) | Scores: ${m.enEsParity.exactScoreParity}/100, Interactions: ${m.enEsParity.interactionCountParity}/100, Sections: ${m.enEsParity.sectionCountParity}/100, EN header leaks: **${m.enEsParity.englishHeaderLeaksInEs}** |`,
  `| 11 | Small-Delta Sensitivity (25 profiles) | Mean Jaccard distance \`${m.smallDeltaSensitivity.meanJaccardDistance}\`, contradictions: **${m.smallDeltaSensitivity.contradictionsIntroduced}** |`,
  `| 12 | Large-Delta Sensitivity (25 inverted) | Mean Jaccard distance \`${m.largeDeltaSensitivity.meanJaccardDistance}\`, Min \`${m.largeDeltaSensitivity.minJaccardDistance}\`, Recs changed: **${m.largeDeltaSensitivity.recommendationChangedCount}/25** |`,
  "",
  "## 4. Mutation Testing Verification (Defect Detection Proof)",
  "",
  `| Mutation Case | Detected | Evidence |`,
  "|---|---|---|",
  ...mt.results.map((r) => `| \`${r.name}\` | ${r.detected ? "**YES**" : "NO"} | \`${r.detail}\` |`),
  "",
  `**Overall Mutation Detection Rate:** \`${mt.detectedCount}/${mt.totalMutations}\` (\`${(mt.detectionRate * 100).toFixed(0)}%\`)`,
  "",
  "## 5. IPIP-NEO-120 Identical-Domain / Divergent-Facet Differentiation",
  "",
  "| Metric | Person A (`warm-connector`) vs Person B (`assertive-driver`) |",
  "|---|---|",
  `| Broad Extraversion domain score | **${nd.personADomainE}%** vs **${nd.personBDomainE}%** (identical = \`${nd.domainScoresIdentical}\`) |`,
  `| Executive + Interaction Jaccard distance | **\`${nd.summaryJaccardDistance}\`** (threshold ≥ \`0.25\`) |`,
  `| Distinct top-5 facets | **${nd.distinctTopFacetCount}** |`,
  `| Distinct triggered interaction IDs | ${nd.distinctInteractionIds.map((x) => `\`${x}\``).join(", ")} |`,
  "",
  "## 6. Real Bugs Caught & Fixed by This Laboratory",
  "",
  "- **Wave 3E (`engine.ts`):** `normalizeTraitPct` previously misread normalized `4%` Openness as a 1–5 Likert score and wrote `75%` in executive copy. Fixed by explicit scale-origin detection from field shape.",
  "- **Wave 4A (`interactions.ts`):** Full 12,291-token coverage scan caught the **exact same `val > 5` bug** still hiding inside `interactions.ts` (`opp_pair_54_b` rendered `Openness 75%` instead of `4%` inside `KEY INTERACTION`). Fixed identically.",
  "- **Wave 4A (`quality-lab.ts`):** Mutation testing caught a trailing `\\b` regex bug after `%` that skipped tokens followed by punctuation (e.g. `94%.`, `75%,`). Fixed to scan all `\\b\\d{1,3}(?:%|\\/100(?!\\d))` occurrences.",
  "- **Wave 4A (`engine.ts`):** Fixed stray leading whitespace before `## THE PSYPHER FRAMEWORK` header caught by EN/ES section-parity check.",
  "",
  "## 7. Before vs. After Narrative Personalization (Wave 3E → Wave 4A)",
  "",
  "- **Before (static `playbook2`):** `\"Share one uncertain assumption with a trusted peer and invite a specific counter-argument.\"` (identical across contrasting profiles).",
  "- **After (6-field `StructuredExperiment` library — 24 templates):** Every experiment carries (1) live `EvidenceReference[]`, (2) concrete activity, (3) realistic time commitment, (4) observable outcome, (5) reflection question, and (6) explicit `whenUnsuitable` guardrail.",
  "",
  "## 8. Worst-Performing High-Overlap Opposing Pairs",
  "",
  "| Pair | BFI L1 Delta | Jaccard Similarity |",
  "|---|---:|---:|",
  ...m.narrativeSimilarity.worstOpposingPairs.map(
    (p) => `| \`${p.leftId}\` vs \`${p.rightId}\` | ${p.scoreL1Delta} pts | \`${p.jaccard}\` |`
  ),
  "",
].join("\n");

const outPath = path.join(process.cwd(), "docs", "REPORT_QUALITY_LAB.md");
fs.writeFileSync(outPath, md, "utf8");
console.log(`Wrote ${outPath} (${audit.totalProfiles} profiles, ${nc.totalDisplayedNumericalClaims} numerical tokens audited).`);
