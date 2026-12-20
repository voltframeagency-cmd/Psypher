import type { HybridReport } from "@/lib/psychology/scoring";

export type ProvenanceStatus =
  | "directly_assessed"
  | "derived_interpretation"
  | "illustrative_model"
  | "insufficient_information";

export interface ProvenanceMeta {
  status: ProvenanceStatus;
  label: string;
  shortLabel: string;
  source: string;
  explanation: string;
}

export const PROVENANCE_LABELS: Record<ProvenanceStatus, string> = {
  directly_assessed: "Directly assessed",
  derived_interpretation: "Derived interpretation",
  illustrative_model: "Illustrative model",
  insufficient_information: "Insufficient information",
};

/**
 * Zero-safe numeric extractor.
 * Preserves legitimate `0` scores while turning `null`, `undefined`, and `NaN`
 * into `null` so missing evidence is never silently converted to `50` or `78`.
 */
export function asFiniteNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
}

export function formatScorePct(value: unknown): string {
  const num = asFiniteNumber(value);
  return num === null ? "—" : `${Math.round(num)}%`;
}

export function hasMeasuredBfi(report: HybridReport | null | undefined): boolean {
  const bfi = report?.selfReport?.bfi;
  if (!bfi) return false;
  const required = ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"];
  const alt = ["OPEN_MINDEDNESS", "CONSCIENTIOUSNESS", "EXTRAVERSION", "AGREEABLENESS", "NEGATIVE_EMOTIONALITY"];
  const hasCanonical = required.every((k) => asFiniteNumber(bfi[k]) !== null);
  const hasRaw = alt.every((k) => asFiniteNumber(bfi[k]) !== null);
  if (!hasCanonical && !hasRaw) return false;
  const metrics = report?.completionMetrics;
  if (metrics && metrics.answeredCount < 15) return false;
  return true;
}

export function getDimensionProvenance(
  report: HybridReport | null | undefined,
  dimension:
    | "bigFive"
    | "darkTriad"
    | "attachment"
    | "responseFraming"
    | "congruency"
    | "cognitiveWiring"
    | "schwartz"
    | "resilience"
    | "pressureContrast"
    | "vocational"
): ProvenanceMeta {
  const mp = report?.measurementProvenance;
  const bfiReady = hasMeasuredBfi(report);
  const dt = report?.selfReport?.darkTriad;
  const dtReady =
    !!dt &&
    (asFiniteNumber(dt.Machiavellianism) !== null ||
      asFiniteNumber(dt.MACHIAVELLIANISM) !== null);
  const attach = report?.selfReport?.attachment;
  const attachReady = !!attach && typeof attach.Style === "string" && attach.Style.length > 0;

  switch (dimension) {
    case "bigFive":
      return bfiReady
        ? {
            status: "directly_assessed",
            label: PROVENANCE_LABELS.directly_assessed,
            shortLabel: "BFI-2-S · 30 items",
            source: "BFI-2-S Questionnaire (30 items)",
            explanation:
              "Calculated directly from your responses to the 30-item Big Five questionnaire. Bands reflect published reliability approximations, not clinical cutoffs.",
          }
        : {
            status: "insufficient_information",
            label: PROVENANCE_LABELS.insufficient_information,
            shortLabel: "Incomplete items",
            source: "BFI-2-S Questionnaire",
            explanation:
              "Too few Big Five questionnaire responses are present to compute reliable domain scores.",
          };

    case "darkTriad":
      return dtReady
        ? {
            status: "directly_assessed",
            label: PROVENANCE_LABELS.directly_assessed,
            shortLabel: report?.sd3 ? "SD3 · 27 items" : "DTDD · 12 items",
            source: report?.sd3 ? "Short Dark Triad (27 items)" : "Dirty Dozen (12 items)",
            explanation:
              "Calculated directly from your self-report responses on non-clinical interpersonal strategy and temperament items.",
          }
        : {
            status: "insufficient_information",
            label: PROVENANCE_LABELS.insufficient_information,
            shortLabel: "Incomplete items",
            source: "Shadow scale",
            explanation:
              "Insufficient shadow-scale responses were provided to compute this profile.",
          };

    case "attachment":
      return attachReady
        ? {
            status: "directly_assessed",
            label: PROVENANCE_LABELS.directly_assessed,
            shortLabel: "AAS-12 · 12 items",
            source: "Adult Attachment Scale (12 items)",
            explanation:
              "Computed directly from your 12 attachment-style self-report responses covering closeness, comfort with dependency, and relational anxiety.",
          }
        : {
            status: "insufficient_information",
            label: PROVENANCE_LABELS.insufficient_information,
            shortLabel: "Incomplete items",
            source: "Adult Attachment Scale",
            explanation:
              "Attachment responses are missing or incomplete; no style classification is assigned.",
          };

    case "responseFraming": {
      const hasFraming =
        mp?.responseFraming === "measured_scenario_preference" ||
        mp?.responseFraming === "measured_text_sample" ||
        Boolean(report?.hasTextSample && report?.linguistic);
      if (!hasFraming) {
        return {
          status: "insufficient_information",
          label: PROVENANCE_LABELS.insufficient_information,
          shortLabel: "Optional · Not provided",
          source: "Scenario Framing / Writing Sample",
          explanation:
            "You did not submit optional scenario responses or a writing sample, so behavioral framing markers are omitted rather than estimated.",
        };
      }
      const isText = mp?.responseFraming === "measured_text_sample";
      return {
        status: "directly_assessed",
        label: PROVENANCE_LABELS.directly_assessed,
        shortLabel: isText ? "Writing sample" : "Scenario responses",
        source: isText ? "LIWC-inspired text analysis" : "Structured Scenario Selections",
        explanation: isText
          ? "Measured directly from word-pattern frequencies in your submitted writing sample."
          : "Measured directly from your choices across the optional communication scenarios.",
      };
    }

    case "congruency": {
      const score = asFiniteNumber(report?.overallCongruencyScore);
      if (score === null || !report?.congruency || report.congruency.length === 0) {
        return {
          status: "insufficient_information",
          label: PROVENANCE_LABELS.insufficient_information,
          shortLabel: "Requires framing input",
          source: "Self-Report vs Framing Comparison",
          explanation:
            "Congruency requires both questionnaire responses and optional scenario or writing inputs. Because framing input was omitted, no score is shown.",
        };
      }
      return {
        status: "derived_interpretation",
        label: PROVENANCE_LABELS.derived_interpretation,
        shortLabel: "Cross-vector index",
        source: "Divergence: Questionnaire vs Framing",
        explanation:
          "Compares self-reported trait averages against your observed scenario or text framing markers to highlight alignment or tension.",
      };
    }

    case "cognitiveWiring": {
      const code = report?.selfReport?.cognitiveWiring;
      if (!bfiReady || !code || code.trim().length !== 4) {
        return {
          status: "insufficient_information",
          label: PROVENANCE_LABELS.insufficient_information,
          shortLabel: "Missing core traits",
          source: "Derived from Big Five",
          explanation:
            "Cognitive preference mapping cannot be generated without valid Big Five domain scores.",
        };
      }
      return {
        status: "derived_interpretation",
        label: PROVENANCE_LABELS.derived_interpretation,
        shortLabel: "Derived from Big Five",
        source: "4-Letter Heuristic from BFI-2-S",
        explanation:
          "Mapped heuristically from your Big Five scores for narrative clarity. This is not an independently administered MBTI® or Jungian instrument.",
      };
    }

    case "schwartz":
      if (!report?.schwartz || !bfiReady) {
        return {
          status: "insufficient_information",
          label: PROVENANCE_LABELS.insufficient_information,
          shortLabel: "Insufficient data",
          source: "Heuristic Value Orientation",
          explanation:
            "Value orientation estimates require complete Big Five data. Missing inputs are never filled with neutral defaults.",
        };
      }
      return {
        status: "derived_interpretation",
        label: PROVENANCE_LABELS.derived_interpretation,
        shortLabel: "Heuristic estimate",
        source: "Estimated from Big Five & Framing",
        explanation:
          "Exploratory value orientation modeled from your Big Five and framing markers. Psypher does not administer a copyrighted Schwartz PVQ questionnaire.",
      };

    case "resilience":
      if (!report?.resilience || !bfiReady) {
        return {
          status: "insufficient_information",
          label: PROVENANCE_LABELS.insufficient_information,
          shortLabel: "Insufficient data",
          source: "Derived from Big Five",
          explanation:
            "Resilience summary indices require valid Big Five baseline scores.",
        };
      }
      return {
        status: "derived_interpretation",
        label: PROVENANCE_LABELS.derived_interpretation,
        shortLabel: "Derived from Big Five",
        source: "Composite of Big Five Domains",
        explanation:
          "Calculated from your Big Five emotional stability, conscientiousness, and interpersonal scores — not a separate clinical resilience inventory.",
      };

    case "pressureContrast":
      return {
        status: "illustrative_model",
        label: PROVENANCE_LABELS.illustrative_model,
        shortLabel: "Simulated contrast",
        source: "Directional Stress Offset Model",
        explanation:
          "Illustrative directional shift showing how baseline traits commonly feel under sustained pressure. It is not measured during live stress induction.",
      };

    case "vocational":
      return bfiReady
        ? {
            status: "derived_interpretation",
            label: PROVENANCE_LABELS.derived_interpretation,
            shortLabel: "Role-fit heuristic",
            source: "Big Five & Cognitive Mapping",
            explanation:
              "Reflective environment ideas matched heuristically to your Big Five profile — not a validated occupational aptitude or hiring test.",
          }
        : {
            status: "insufficient_information",
            label: PROVENANCE_LABELS.insufficient_information,
            shortLabel: "Missing core traits",
            source: "Role-fit heuristic",
            explanation:
              "Environmental recommendations require complete Big Five baseline data.",
          };
  }
}
