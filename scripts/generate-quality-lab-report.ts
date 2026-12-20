import fs from "node:fs";
import path from "node:path";
import { runReportQualityLabAudit } from "../src/lib/psychology/quality-lab";

const audit = runReportQualityLabAudit(20261220);
const m = audit.metrics;

const md = [
  "# Psypher Report Quality Laboratory — 1,000-Profile Synthetic Audit",
  "",
  `> **Seed:** \`${audit.seed}\` · **Total Synthetic Profiles:** \`${audit.totalProfiles}\` · **Generated:** ${new Date().toISOString()}`,
  ">",
  "> **Scientific Caveat:** Synthetic fixture diversity tests software determinism, score-to-narrative traceability, contradiction absence, and recommendation branching. It **cannot** establish empirical psychometric validity, real-world population distributions, normative accuracy, or customer satisfaction.",
  "",
  "## 1. Corpus Composition (9 Strata)",
  "",
  "| Stratum | Count |",
  "|---|---:|",
  ...Object.entries(audit.stratumCounts).map(([k, v]) => `| \`${k}\` | ${v} |`),
  "",
  "## 2. Twelve Automated Quality Metrics",
  "",
  "| # | Metric | Measured Result |",
  "|---:|---|---|",
  `| 1 | Exact Sentence Repetition | ${m.exactSentenceRepetition.uniqueSentences} unique / ${m.exactSentenceRepetition.totalSentenceOccurrences} total occurrences (repetition ratio: \`${m.exactSentenceRepetition.overallRepetitionRatio}\`) |`,
  `| 2 | Narrative Similarity (Opposing Pairs) | Mean Jaccard \`${m.narrativeSimilarity.opposingMeanJaccard}\`, Median \`${m.narrativeSimilarity.opposingMedianJaccard}\`, P95 \`${m.narrativeSimilarity.opposingP95Jaccard}\`, Max \`${m.narrativeSimilarity.opposingMaxJaccard}\` (${m.narrativeSimilarity.opposingPairsChecked} pairs) |`,
  `| 3 | Contradictory Interpretations | **${m.contradictions.count}** |`,
  `| 4 | Unsupported Psychological Claims | **${m.unsupportedClaims.count}** |`,
  `| 5 | Score-to-Narrative Consistency | **${m.scoreToNarrativeConsistency.matches}/${m.scoreToNarrativeConsistency.checksPerformed}** (\`${(m.scoreToNarrativeConsistency.matchRate * 100).toFixed(1)}%\`) |`,
  `| 6 | Missing-Data Handling | **${m.missingDataHandling.passed}/${m.missingDataHandling.profilesChecked}** passed |`,
  `| 7 | Deterministic Reproducibility | **${m.deterministicReproducibility.byteIdenticalPairs}/${m.deterministicReproducibility.pairsChecked}** byte-identical pairs |`,
  `| 8 | Recommendation Diversity | **${m.recommendationDiversity.uniquePlaybookItems}** unique playbook items, **${m.recommendationDiversity.uniqueExperiments}** unique 7-day experiments (${m.recommendationDiversity.totalPlaybookSlots} slots) |`,
  `| 9 | Trait Interaction Coverage | **${m.traitInteractionCoverage.distinctRuleIds}** distinct interaction rules fired |`,
  `| 10 | EN/ES Parity (100 stratified) | Scores: ${m.enEsParity.exactScoreParity}/${m.enEsParity.profilesChecked}, Interactions: ${m.enEsParity.interactionCountParity}/${m.enEsParity.profilesChecked}, Sections: ${m.enEsParity.sectionCountParity}/${m.enEsParity.profilesChecked}, EN header leaks: **${m.enEsParity.englishHeaderLeaksInEs}** |`,
  `| 11 | Small-Delta Sensitivity (25 profiles) | Mean Jaccard distance \`${m.smallDeltaSensitivity.meanJaccardDistance}\`, contradictions introduced: **${m.smallDeltaSensitivity.contradictionsIntroduced}** |`,
  `| 12 | Large-Delta Sensitivity (25 inverted) | Mean Jaccard distance \`${m.largeDeltaSensitivity.meanJaccardDistance}\`, Min \`${m.largeDeltaSensitivity.minJaccardDistance}\`, Recommendations changed: **${m.largeDeltaSensitivity.recommendationChangedCount}/${m.largeDeltaSensitivity.profilesChecked}** |`,
  "",
  "## 3. Most Repeated Passages (Separated from Justified Disclaimers)",
  "",
  "### Narrative Passages (Top 10)",
  "",
  "| Count | Share | Passage |",
  "|---:|---:|---|",
  ...m.exactSentenceRepetition.topRepeatedNarrative.map(
    (r) => `| ${r.count} | ${(r.ratio * 100).toFixed(1)}% | ${r.sentence.replace(/\|/g, "\\|")} |`
  ),
  "",
  "### Justified Scientific Uncertainty Disclaimers",
  "",
  m.exactSentenceRepetition.topRepeatedDisclaimers.length === 0
    ? "_None matched in executive summary section._"
    : m.exactSentenceRepetition.topRepeatedDisclaimers
        .map((r) => `- (${r.count}× / ${(r.ratio * 100).toFixed(1)}%) ${r.sentence}`)
        .join("\n"),
  "",
  "## 4. Worst-Performing High-Overlap Opposing Pairs",
  "",
  "| Pair | BFI L1 Delta | Jaccard Similarity |",
  "|---|---:|---:|",
  ...m.narrativeSimilarity.worstOpposingPairs.map(
    (p) => `| \`${p.leftId}\` vs \`${p.rightId}\` | ${p.scoreL1Delta} pts | \`${p.jaccard}\` |`
  ),
  "",
  "## 5. Trait Interaction Rule Coverage",
  "",
  "| Rule ID | Fires (of 1,000) |",
  "|---|---:|",
  ...Object.entries(m.traitInteractionCoverage.ruleFrequencies)
    .sort((a, b) => b[1] - a[1])
    .map(([id, cnt]) => `| \`${id}\` | ${cnt} |`),
  "",
  "## 6. Wave 3E Fixes Verified by This Lab",
  "",
  "- Fixed `playbook2` static boilerplate in `src/lib/psychology/engine.ts` with genuinely score-grounded recommendations tied directly to Openness, Conscientiousness, Neuroticism, Machiavellianism, Agreeableness, and Extraversion.",
  "- Fixed `playbook3` catch-all branching across Avoidant, Anxious, high-Shadow, low-Extraversion, and Secure baselines.",
  "- Fixed subtle bug where `\"Insufficient data\".includes(\"I\")` could falsely route missing cognitive wiring into the introverted (`I`) branch.",
  "- Restricted `/internal/report-comparator` behind `isInternalToolAuthorized()` so production builds do not expose internal QA tools.",
  "",
  "## 7. Recommended Next Improvements (Wave 4)",
  "",
  "- Expand `playbook1` and `playbook2` into domain-pair matrices (including Dark Triad × Attachment × Neuroticism) to reduce opposing-pair overlap further without hollow paraphrasing.",
  "- Add empirical human-subject pilot review once commercial licensing or modular IPIP-NEO-120 migration proceeds.",
  "- Pair synthetic diversity metrics with anonymized comprehension & perceived-specificity ratings from consenting validation participants.",
  "",
].join("\n");

const outPath = path.join(process.cwd(), "docs", "REPORT_QUALITY_LAB.md");
fs.writeFileSync(outPath, md, "utf8");
console.log(`Wrote ${outPath} (${audit.totalProfiles} profiles audited).`);
