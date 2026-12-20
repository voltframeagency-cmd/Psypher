import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  MARKETING_PREVIEW_LAYERS,
  MARKETING_SAMPLE_META,
  MARKETING_SAMPLE_REPORT,
} from "../lib/psychology/marketing-sample";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Marketing Preview Consistency Tests ===");

check("Sample dossier is explicitly labeled as synthetic sample", () => {
  assert.match(MARKETING_SAMPLE_META.reportId, /SAMPLE/i);
  assert.match(MARKETING_SAMPLE_META.label, /synthetic sample/i);
  assert.match(MARKETING_SAMPLE_META.disclaimer, /synthetic/i);
});

check("Big Five preview matches live normalized sample report exactly", () => {
  const layer = MARKETING_PREVIEW_LAYERS.find((l) => l.id === "BIG5");
  assert.ok(layer, "BIG5 layer missing");
  const bfi = MARKETING_SAMPLE_REPORT.selfReport.bfi;
  for (const trait of layer.traits) {
    assert.equal(trait.val, bfi[trait.name], `Mismatch on ${trait.name}`);
  }
});

check("Big Five narrative cites actual top 2 traits and never claims a <50% trait is High/dominant", () => {
  const layer = MARKETING_PREVIEW_LAYERS.find((l) => l.id === "BIG5")!;
  const sorted = [...layer.traits].sort((a, b) => b.val - a.val);
  assert.ok(
    layer.desc.includes(`${sorted[0].name} (${sorted[0].val}%)`),
    `Expected top trait ${sorted[0].name} (${sorted[0].val}%) in narrative: ${layer.desc}`
  );
  assert.ok(
    layer.desc.includes(`${sorted[1].name} (${sorted[1].val}%)`),
    `Expected second trait ${sorted[1].name} (${sorted[1].val}%) in narrative: ${layer.desc}`
  );
  for (const trait of layer.traits) {
    if (trait.val < 50) {
      assert.doesNotMatch(
        layer.desc,
        new RegExp(`(High|dominant trait is.*)\\s*${trait.name}`, "i"),
        `Narrative falsely claims low trait ${trait.name} (${trait.val}%) is high/dominant`
      );
    }
  }
  assert.doesNotMatch(
    layer.desc,
    /Machiavellianism/i,
    "Big Five narrative must not claim Machiavellianism is on the Big Five chart"
  );
});

check("Shadow preview matches live Dark Triad scores exactly", () => {
  const layer = MARKETING_PREVIEW_LAYERS.find((l) => l.id === "DARK")!;
  const dt = MARKETING_SAMPLE_REPORT.selfReport.darkTriad;
  const mach = layer.traits.find((t) => t.name === "Machiavellianism")!;
  const narc = layer.traits.find((t) => t.name === "Narcissism")!;
  const psych = layer.traits.find((t) => t.name === "Psychopathy")!;
  assert.equal(mach.val, dt.Machiavellianism);
  assert.equal(narc.val, dt.Narcissism);
  assert.equal(psych.val, dt.Psychopathy);
});

check("Framing preview matches live scenario linguistic scores and omits invented precision", () => {
  const layer = MARKETING_PREVIEW_LAYERS.find((l) => l.id === "FRAMING")!;
  const ling = MARKETING_SAMPLE_REPORT.linguistic!;
  assert.ok(ling, "Expected sample linguistic markers");
  assert.equal(layer.traits[0].val, ling.cognitiveComplexity);
  assert.equal(layer.traits[1].val, ling.certaintlyLanguage);
  assert.equal(layer.traits[2].val, ling.powerLanguage);
  assert.equal(layer.traits[3].val, ling.authenticityScore);
  assert.equal(layer.traits[4].val, MARKETING_SAMPLE_REPORT.resilience?.Overall);
  const combined = MARKETING_PREVIEW_LAYERS.map((l) => `${l.title} ${l.desc} ${l.note}`).join(" ");
  assert.doesNotMatch(combined, /40%\s*faster/i);
  assert.doesNotMatch(combined, /zero sugarcoating/i);
});

check("Landing page no longer makes unclarified 7-framework claim", () => {
  const pageSrc =
    fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8") +
    "\n" +
    fs.readFileSync(
      path.join(process.cwd(), "src/components/landing/LandingInteractiveClient.tsx"),
      "utf8"
    );
  const previewSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/landing/ReportPreviewShowcase.tsx"),
    "utf8"
  );
  assert.doesNotMatch(pageSrc, /Seven established psychometric frameworks/i);
  assert.doesNotMatch(pageSrc, /54 items · ~10 min · 7 frameworks/i);
  assert.doesNotMatch(pageSrc + previewSrc, /3D Lock\.svg/);
  assert.match(previewSrc, /lock-l1-obsidian-alpha\.webp/);
});

console.log(`\nMarketing preview consistency passed: ${passed} assertions.`);
