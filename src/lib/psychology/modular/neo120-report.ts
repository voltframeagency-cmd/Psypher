import {
  IPIP_NEO_120_ITEMS,
  IPIP_NEO_120_METADATA,
} from "@/lib/psychology/modular/ipip-neo-120";
import {
  scoreIpipNeo120Facets,
  type IpipNeo120FacetResult,
  type IpipNeo120FacetSnapshot,
} from "@/lib/psychology/modular/engine";
import {
  instantiateExperiment,
  type EvidenceReference,
  type StructuredExperiment,
} from "@/lib/psychology/experiments";

export const NEO120_REPORT_VERSION = "neo120-exp-1.0.0";

const UNCERTAINTY_NOTE_EN =
  "Raw linear 0–100 scale transformation from self-report items (non-normative; not a population percentile or clinical score).";
const UNCERTAINTY_NOTE_ES =
  "Transformación lineal 0–100 de autoinforme (no normativa; no representa percentil poblacional ni diagnóstico clínico).";

interface FacetCopy {
  high: string;
  balanced: string;
  low: string;
  strengthHigh: string;
  strengthLow: string;
  blindSpotHigh: string;
  blindSpotLow: string;
}

const FACET_COPY_EN: Record<string, FacetCopy> = {
  N1: {
    high: "You scan ahead for potential pitfalls and anticipate risks earlier than peers.",
    balanced: "You register realistic risks without persistent anticipatory tension.",
    low: "You stay remarkably steady when outcomes remain uncertain.",
    strengthHigh: "Thorough risk anticipation and early contingency planning.",
    strengthLow: "Calm composure during ambiguous rollouts.",
    blindSpotHigh: "Treating low-probability worries as urgent threats.",
    blindSpotLow: "Underestimating legitimate early warning signals.",
  },
  N2: {
    high: "Frustration and perceived unfairness register quickly and strongly.",
    balanced: "You notice irritation when standards slip but regulate expression reasonably well.",
    low: "You rarely flare up even when others push back or miss expectations.",
    strengthHigh: "Fast signal when boundaries or promises are broken.",
    strengthLow: "Steady tone in heated negotiations.",
    blindSpotHigh: "Escalating tension before checking intent.",
    blindSpotLow: "Suppressing warranted pushback until resentment builds.",
  },
  N3: {
    high: "Setbacks and heavy workloads can pull your baseline optimism down noticeably.",
    balanced: "Your mood dips transiently after losses and recovers with context.",
    low: "You bounce back from disappointment with relatively stable optimism.",
    strengthHigh: "Realistic appraisal of weight and human cost.",
    strengthLow: "Consistent emotional endurance across tough cycles.",
    blindSpotHigh: "Discounting small wins during prolonged sprints.",
    blindSpotLow: "Moving past team fatigue too rapidly.",
  },
  N4: {
    high: "You monitor how others evaluate your words and presence closely.",
    balanced: "You care about social perception without being immobilized by it.",
    low: "You speak and act comfortably even under unfamiliar scrutiny.",
    strengthHigh: "Tactful awareness of audience sensitivity.",
    strengthLow: "Confident composure in public or high-visibility moments.",
    blindSpotHigh: "Over-rehearsing or holding back valuable drafts.",
    blindSpotLow: "Missing subtle signs that an audience felt uncomfortable.",
  },
  N5: {
    high: "Immediate rewards and urges feel vivid, making delayed gratification harder under fatigue.",
    balanced: "You indulge selectively while keeping core commitments intact.",
    low: "You resist short-term temptations and keep steady self-regulation.",
    strengthHigh: "Responsive appetite for momentum and rewarding experiences.",
    strengthLow: "Reliable discipline when stakes demand patience.",
    blindSpotHigh: "Saying yes to short-term distractions over long-term priorities.",
    blindSpotLow: "Becoming overly austere when spontaneity would help.",
  },
  N6: {
    high: "Compounding deadlines or unexpected shocks feel taxing without recovery buffers.",
    balanced: "You handle moderate pressure well and feel load during stacked crises.",
    low: "You hold cognitive clarity even when timelines compress sharply.",
    strengthHigh: "Attentiveness to sustainable pacing and buffer planning.",
    strengthLow: "Reliable crisis poise when teams need calm triage.",
    blindSpotHigh: "Feeling overwhelmed before offloading reversible tasks.",
    blindSpotLow: "Normalizing unsustainable workloads for yourself or others.",
  },
  E1: {
    high: "You radiate approachability and build warm personal rapport quickly.",
    balanced: "You are cordial and open once context feels mutual.",
    low: "You keep interpersonal warmth reserved and selective.",
    strengthHigh: "Natural trust-building and psychological ease in rooms.",
    strengthLow: "Clear professional boundaries with minimal emotional spillover.",
    blindSpotHigh: "Avoiding firm feedback to protect warmth.",
    blindSpotLow: "Coming across as distant before colleagues know you.",
  },
  E2: {
    high: "Group energy fuels you; you naturally gravitate toward lively collaborative settings.",
    balanced: "You enjoy group work in proportion to quiet solo time.",
    low: "Solitude restores your energy far more effectively than crowds.",
    strengthHigh: "Energizing group momentum and broad network reach.",
    strengthLow: "Sustained independent focus without social distraction.",
    blindSpotHigh: "Under-allocating quiet time for deep synthesis.",
    blindSpotLow: "Missing informal alignment happening in group settings.",
  },
  E3: {
    high: "You step forward naturally to take charge, set direction, and voice preferences.",
    balanced: "You lead when needed and share the floor comfortably otherwise.",
    low: "You prefer influence by preparation and consensus rather than directing the room.",
    strengthHigh: "Decisive leadership and clear ownership during stalemates.",
    strengthLow: "Space-creating listening that draws out quieter peers.",
    blindSpotHigh: "Dominating discussions before others finish framing.",
    blindSpotLow: "Deferring clear calls that need someone to commit.",
  },
  E4: {
    high: "You maintain a brisk tempo and thrive with packed, energetic schedules.",
    balanced: "You toggle effectively between brisk bursts and deliberate pacing.",
    low: "You prefer a measured, unhurried cadence with room to think.",
    strengthHigh: "High throughput and visible forward momentum.",
    strengthLow: "Calm sustainability that reduces rushed mistakes.",
    blindSpotHigh: "Confusing motion with strategic leverage.",
    blindSpotLow: "Appearing slow to pivot in fast-moving environments.",
  },
  E5: {
    high: "Novelty, bold stakes, and dynamic stimulation actively energize you.",
    balanced: "You appreciate occasional adventure alongside reliable routines.",
    low: "Steady, low-drama environments keep you sharpest.",
    strengthHigh: "Appetite for breakthrough opportunities and calculated risk.",
    strengthLow: "Consistency in precision-heavy, low-error operations.",
    blindSpotHigh: "Getting bored with vital maintenance work.",
    blindSpotLow: "Hesitating on high-upside moves that lack guarantees.",
  },
  E6: {
    high: "You bring visible optimism and buoyancy that lift group morale.",
    balanced: "Your outlook stays measured — encouraging without glossing over facts.",
    low: "Your demeanor leans sober, understated, and matter-of-fact.",
    strengthHigh: "Contagious morale during uncertain stretches.",
    strengthLow: "Grounded realism that avoids forced positivity.",
    blindSpotHigh: "Smoothing over sober warnings with optimism.",
    blindSpotLow: "Being read as discouraged when simply neutral.",
  },
  O1: {
    high: "You generate vivid mental models, concepts, and unconventional scenarios easily.",
    balanced: "You combine practical thinking with occasional imaginative leaps.",
    low: "You stay anchored in tangible, concrete realities rather than abstraction.",
    strengthHigh: "Original vision and reframing complex problems.",
    strengthLow: "Pragmatic grounding free of speculative detours.",
    blindSpotHigh: "Drifting into possibilities past execution deadlines.",
    blindSpotLow: "Missing novel options outside existing templates.",
  },
  O2: {
    high: "Visual craft, design harmony, and sensory nuance matter deeply to you.",
    balanced: "You notice quality presentation without letting form override utility.",
    low: "Pure functionality outweighs aesthetic flourish in your choices.",
    strengthHigh: "Sharp taste and elevated product or communication craft.",
    strengthLow: "Fast focus on utility without over-polishing.",
    blindSpotHigh: "Spending extra cycles perfecting aesthetics prematurely.",
    blindSpotLow: "Undervaluing how presentation shapes user trust.",
  },
  O3: {
    high: "Emotional texture and inner nuance inform how you read people and choices.",
    balanced: "You register emotions alongside objective evidence.",
    low: "You prioritize detached logic over subjective mood cues.",
    strengthHigh: "Rich empathy and sensitivity to subtle relational shifts.",
    strengthLow: "Analytical neutrality during emotionally charged calls.",
    blindSpotHigh: "Over-weighting mood fluctuations in long-term plans.",
    blindSpotLow: "Missing emotional buy-in required for adoption.",
  },
  O4: {
    high: "You welcome unfamiliar methods, cultures, and experiments eagerly.",
    balanced: "You blend familiar anchors with selective exploration.",
    low: "You value proven routines and predictable transitions.",
    strengthHigh: "Fast adaptation across changing contexts.",
    strengthLow: "Operational continuity and low switching cost.",
    blindSpotHigh: "Chasing novelty before milking working systems.",
    blindSpotLow: "Resisting improvements simply because they disrupt habit.",
  },
  O5: {
    high: "Abstract ideas, complex frameworks, and intellectual debate genuinely energize you.",
    balanced: "You engage theory selectively when it illuminates practical outcomes.",
    low: "You prefer direct, actionable guidance over abstract discussion.",
    strengthHigh: "Deep conceptual mastery and first-principles problem solving.",
    strengthLow: "Clarity and impatience with needless theorizing.",
    blindSpotHigh: "Over-intellectualizing decisions that need plain action.",
    blindSpotLow: "Skipping root-cause frameworks when symptoms repeat.",
  },
  O6: {
    high: "You readily question legacy norms and re-examine conventional assumptions.",
    balanced: "You weigh tradition and reform pragmatically case by case.",
    low: "You respect established rules, standards, and tested structures.",
    strengthHigh: "Independent reform mindset when legacy rules stagnate.",
    strengthLow: "Stewardship of institutional consistency and order.",
    blindSpotHigh: "Discarding conventions that quietly prevent failures.",
    blindSpotLow: "Holding onto outdated rules past their usefulness.",
  },
  A1: {
    high: "You tend to assume good intent until evidence suggests otherwise.",
    balanced: "You combine openness with pragmatic verification.",
    low: "You look for proof of reliability and verify motives before opening up.",
    strengthHigh: "Frictionless initial collaboration and rapid rapport.",
    strengthLow: "Healthy due diligence against misaligned incentives.",
    blindSpotHigh: "Missing early red flags in high-stakes commitments.",
    blindSpotLow: "Creating guardedness that slows honest exchange.",
  },
  A2: {
    high: "Direct honesty and principled straightforwardness guide your dealings.",
    balanced: "You value integrity while adapting phrasing diplomatically.",
    low: "You are comfortable with tactical framing and selective disclosure.",
    strengthHigh: "High credibility and unambiguous agreements.",
    strengthLow: "Tactical poise in competitive, zero-sum arenas.",
    blindSpotHigh: "Revealing leverage needlessly in tough negotiations.",
    blindSpotLow: "Eroding long-term trust when maneuvers feel opaque.",
  },
  A3: {
    high: "Supporting others' progress comes naturally and feels rewarding.",
    balanced: "You help willingly while keeping personal bandwidth visible.",
    low: "You guard your own objectives closely and help selectively.",
    strengthHigh: "Strong mentorship and dependable team backing.",
    strengthLow: "Clear focus on core individual deliverables.",
    blindSpotHigh: "Over-committing time to solve others' solvable problems.",
    blindSpotLow: "Being read as overly transactional in shared efforts.",
  },
  A4: {
    high: "You naturally de-escalate friction and look for win-win resolution.",
    balanced: "You collaborate smoothly yet hold firm when principles matter.",
    low: "You stay comfortable with blunt debate and direct confrontation.",
    strengthHigh: "Durable coalitions and constructive conflict repair.",
    strengthLow: "Willingness to surface hard truths without softening.",
    blindSpotHigh: "Conceding too quickly to preserve short-term harmony.",
    blindSpotLow: "Escalating solvable differences into needless standoffs.",
  },
  A5: {
    high: "You let results speak and rarely seek personal spotlight.",
    balanced: "You share credit naturally while owning clear accomplishments.",
    low: "You advocate for your own impact and visibility decisively.",
    strengthHigh: "Ego-free collaboration and receptive learning posture.",
    strengthLow: "Strong self-advocacy in competitive reviews.",
    blindSpotHigh: "Under-selling contributions that deserve recognition.",
    blindSpotLow: "Over-claiming credit in joint wins.",
  },
  A6: {
    high: "Human impact weighs heavily in how you evaluate policies and outcomes.",
    balanced: "You weigh compassion alongside practical trade-offs.",
    low: "You prioritize objective metrics over emotional hardship cues.",
    strengthHigh: "People-centered judgment that protects long-term trust.",
    strengthLow: "Tough-minded objectivity during hard resource cuts.",
    blindSpotHigh: "Delaying painful but fair decisions too long.",
    blindSpotLow: "Implementing technically sound choices in harsh ways.",
  },
  C1: {
    high: "You back your own competence and expect to figure out tough challenges.",
    balanced: "Your confidence scales realistically with domain familiarity.",
    low: "You question readiness until skills are thoroughly rehearsed.",
    strengthHigh: "Resourceful ownership under ambiguity.",
    strengthLow: "Thorough preparation before making promises.",
    blindSpotHigh: "Assuming you can improvise past genuine skill gaps.",
    blindSpotLow: "Hesitating on stretch roles you could already grow into.",
  },
  C2: {
    high: "Order, clean systems, and structured tracking keep you operating clearly.",
    balanced: "You maintain core structure while tolerating some creative clutter.",
    low: "You operate comfortably amidst flexible, lightly structured setups.",
    strengthHigh: "Low operational friction and crisp handoffs.",
    strengthLow: "Agility in messy, early-stage environments.",
    blindSpotHigh: "Over-tidying systems instead of shipping outputs.",
    blindSpotLow: "Losing track of details as complexity scales.",
  },
  C3: {
    high: "Keeping commitments and honoring explicit obligations matters deeply.",
    balanced: "You follow core rules reliably while applying judgment on edge cases.",
    low: "You favor flexibility over strict adherence to formal rules.",
    strengthHigh: "Unquestioned dependability on promises made.",
    strengthLow: "Pragmatic bypassing of stale bureaucracy.",
    blindSpotHigh: "Honoring outdated commitments past strategic value.",
    blindSpotLow: "Undermining trust by bending shared agreements.",
  },
  C4: {
    high: "You set ambitious targets and push steadily toward visible mastery.",
    balanced: "You pursue clear goals while preserving broader life balance.",
    low: "You value contentment and sufficiency over relentless escalation.",
    strengthHigh: "Sustained drive toward demanding benchmarks.",
    strengthLow: "Protection against hollow goal chasing.",
    blindSpotHigh: "Moving goalposts before recognizing progress.",
    blindSpotLow: "Under-targeting capacity when stakes reward stretch.",
  },
  C5: {
    high: "You initiate demanding tasks promptly and carry them across the finish line.",
    balanced: "You push through important work once momentum or deadlines engage.",
    low: "Starting tedious work requires deliberate cues and smaller steps.",
    strengthHigh: "Consistent execution independent of mood.",
    strengthLow: "Acute sensitivity to boring or low-value busywork.",
    blindSpotHigh: "Grinding through low-leverage work out of grit.",
    blindSpotLow: "Deferring foundational tasks until urgency peaks.",
  },
  C6: {
    high: "You think two moves ahead and weigh consequences carefully before acting.",
    balanced: "You match analysis depth to how reversible the decision is.",
    low: "You move swiftly and iterate based on real-world feedback.",
    strengthHigh: "Low rate of avoidable unforced errors.",
    strengthLow: "Fast iteration speed when timing wins.",
    blindSpotHigh: "Analysis delays in fast, reversible windows.",
    blindSpotLow: "Acting before basic downside checks are run.",
  },
};

export interface Neo120FacetInsight {
  facetCode: string;
  facetLabel: string;
  domain: string;
  score: number | null;
  rawMean: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
  interpretation: string;
  strength: string;
  blindSpot: string;
  evidence: EvidenceReference;
}

export interface Neo120DomainAnalysis {
  domainId: string;
  label: string;
  score: number | null;
  spread: number | null;
  isDivergentWithinDomain: boolean;
  highestFacet: IpipNeo120FacetResult | null;
  lowestFacet: IpipNeo120FacetResult | null;
  summary: string;
  facets: Neo120FacetInsight[];
  evidence: EvidenceReference;
}

export interface Neo120InteractionInsight {
  id: string;
  title: string;
  observation: string;
  strength: string;
  blindSpot: string;
  communicationNote: string;
  decisionReflection: string;
  evidence: EvidenceReference[];
}

export interface Neo120Report {
  instrumentId: typeof IPIP_NEO_120_METADATA.instrumentId;
  reportVersion: typeof NEO120_REPORT_VERSION;
  locale: "en" | "es";
  overallStatus: IpipNeo120FacetSnapshot["overallStatus"];
  scaleDisclaimer: string;
  reproducibilityDigest: string;
  executiveSummary: string;
  domainAnalyses: Neo120DomainAnalysis[];
  facetAnalyses: Neo120FacetInsight[];
  highestFacets: Neo120FacetInsight[];
  lowestFacets: Neo120FacetInsight[];
  mixedTraitInteractions: Neo120InteractionInsight[];
  communicationPreferences: string[];
  decisionReflections: string[];
  developmentPlaybook: StructuredExperiment[];
}

function makeEvidence(
  domain: string,
  score: number | null,
  ruleId: string,
  locale: "en" | "es",
  facet?: string,
  provenance: EvidenceReference["provenance"] = score === null
    ? "insufficient_information"
    : "directly_assessed"
): EvidenceReference {
  return {
    instrumentId: "ipip-neo-120-v1",
    domain,
    facet,
    score,
    scale: "0-100_linear_non_normative",
    ruleId,
    provenance,
    locale,
    reportVersion: NEO120_REPORT_VERSION,
    uncertaintyNote: locale === "es" ? UNCERTAINTY_NOTE_ES : UNCERTAINTY_NOTE_EN,
  };
}

function bandOf(score: number | null): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= 65) return "high";
  if (score <= 35) return "low";
  return "balanced";
}

function getFacetScore(snapshot: IpipNeo120FacetSnapshot, code: string): number | null {
  return snapshot.facets.find((f) => f.facetCode === code)?.score ?? null;
}

export function buildIpipNeo120Report(
  snapshot: IpipNeo120FacetSnapshot,
  locale: "en" | "es" = "en"
): Neo120Report {
  const facetAnalyses: Neo120FacetInsight[] = snapshot.facets.map((f) => {
    const band = bandOf(f.score);
    const copy = FACET_COPY_EN[f.facetCode];
    if (band === "insufficient_information" || !copy) {
      return {
        facetCode: f.facetCode,
        facetLabel: f.facetLabel,
        domain: f.domain,
        score: null,
        rawMean: null,
        band: "insufficient_information",
        interpretation:
          locale === "es"
            ? "Datos insuficientes (se requieren al menos 3 de 4 ítems)."
            : "Insufficient information (at least 3 of 4 facet items are required).",
        strength: "Unavailable until sufficient items are answered.",
        blindSpot: "Unavailable until sufficient items are answered.",
        evidence: makeEvidence(f.domain, null, `facet_${f.facetCode.toLowerCase()}`, locale, f.facetCode),
      };
    }
    return {
      facetCode: f.facetCode,
      facetLabel: f.facetLabel,
      domain: f.domain,
      score: f.score,
      rawMean: f.rawMean,
      band,
      interpretation:
        band === "high" ? copy.high : band === "low" ? copy.low : copy.balanced,
      strength: band === "low" ? copy.strengthLow : copy.strengthHigh,
      blindSpot: band === "low" ? copy.blindSpotLow : copy.blindSpotHigh,
      evidence: makeEvidence(f.domain, f.score, `facet_${f.facetCode.toLowerCase()}_${band}`, locale, f.facetCode),
    };
  });

  const domainAnalyses: Neo120DomainAnalysis[] = snapshot.domains.map((d) => {
    const rawFacets = snapshot.facets.filter((f) => f.domain === d.id);
    const scoredFacets = rawFacets.filter((f) => f.score !== null) as Array<
      IpipNeo120FacetResult & { score: number }
    >;
    const sorted = [...scoredFacets].sort((a, b) => b.score - a.score);
    const highestFacet = sorted[0] ?? null;
    const lowestFacet = sorted[sorted.length - 1] ?? null;
    const spread =
      highestFacet && lowestFacet ? highestFacet.score - lowestFacet.score : null;
    const isDivergentWithinDomain = spread !== null && spread >= 25;

    let summary: string;
    if (d.score === null || !highestFacet || !lowestFacet) {
      summary = `${d.label}: insufficient responses to interpret this domain reliably.`;
    } else if (isDivergentWithinDomain) {
      summary = `${d.label} averages ${d.score}% overall, but masks a ${spread}-point internal split: elevated ${highestFacet.facetLabel} (${highestFacet.facetCode} ${highestFacet.score}%) contrasted against restrained ${lowestFacet.facetLabel} (${lowestFacet.facetCode} ${lowestFacet.score}%). Broad domain labels alone would flatten this profile.`;
    } else {
      summary = `${d.label} reads consistently at ${d.score}% (tight ${spread}-point spread from ${lowestFacet.facetLabel} ${lowestFacet.score}% to ${highestFacet.facetLabel} ${highestFacet.score}%).`;
    }

    return {
      domainId: d.id,
      label: d.label,
      score: d.score,
      spread,
      isDivergentWithinDomain,
      highestFacet,
      lowestFacet,
      summary,
      facets: facetAnalyses.filter((f) => f.domain === d.id),
      evidence: makeEvidence(
        d.id,
        d.score,
        `domain_${d.id.toLowerCase()}_${isDivergentWithinDomain ? "divergent" : "consistent"}`,
        locale
      ),
    };
  });

  const scoredAll = facetAnalyses
    .filter((f) => f.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const highestFacets = scoredAll.slice(0, 5);
  const lowestFacets = [...scoredAll].reverse().slice(0, 5);

  const interactions: Neo120InteractionInsight[] = [];
  const g = (code: string) => getFacetScore(snapshot, code);

  // Within-Extraversion Split: Warmth/Gregariousness vs Assertiveness/Activity
  const e1 = g("E1"), e2 = g("E2"), e3 = g("E3"), e4 = g("E4");
  if (e1 !== null && e2 !== null && e3 !== null && e4 !== null) {
    const socialWarmth = Math.round((e1 + e2) / 2);
    const assertiveDrive = Math.round((e3 + e4) / 2);
    if (socialWarmth - assertiveDrive >= 20) {
      interactions.push({
        id: "ext_warm_connector",
        title: "Sociable Connector Profile (Warmth > Assertiveness)",
        observation: `Inside Extraversion, Friendliness (${e1}%) and Gregariousness (${e2}%) substantially exceed Assertiveness (${e3}%) and Activity Level (${e4}%). You energize groups through approachability and inclusion rather than commanding the floor.`,
        strength: "Creates immediate psychological ease and draws diverse voices into collaboration.",
        blindSpot: "Decisions can stay soft or open-ended when a group needs a single firm directive.",
        communicationNote: "People remember how welcome they felt in conversation; close with explicit ownership.",
        decisionReflection: "Check whether consensus-seeking is protecting quality or simply postponing a crisp call.",
        evidence: [
          makeEvidence("EXTRAVERSION", e1, "neo_int_warm_connector", locale, "E1"),
          makeEvidence("EXTRAVERSION", e2, "neo_int_warm_connector", locale, "E2"),
          makeEvidence("EXTRAVERSION", e3, "neo_int_warm_connector", locale, "E3"),
        ],
      });
    } else if (assertiveDrive - socialWarmth >= 20) {
      interactions.push({
        id: "ext_assertive_driver",
        title: "Assertive Driver Profile (Directive Pace > Social Warmth)",
        observation: `Inside Extraversion, Assertiveness (${e3}%) and Activity Level (${e4}%) strongly outpace Friendliness (${e1}%) and Gregariousness (${e2}%). Your outward energy channels into steering outcomes and maintaining tempo rather than small talk.`,
        strength: "Breaks stalemates quickly and drives high-tempo execution in ambiguous meetings.",
        blindSpot: "Directness and speed can unintentionally leave quieter collaborators feeling unheard.",
        communicationNote: "Pair crisp directives with one genuine listening pause before finalizing.",
        decisionReflection: "Ask whether the room genuinely agreed or simply yielded to your momentum.",
        evidence: [
          makeEvidence("EXTRAVERSION", e3, "neo_int_assertive_driver", locale, "E3"),
          makeEvidence("EXTRAVERSION", e4, "neo_int_assertive_driver", locale, "E4"),
          makeEvidence("EXTRAVERSION", e1, "neo_int_assertive_driver", locale, "E1"),
        ],
      });
    }
  }

  // O5 Intellect × C6 Cautiousness
  const o5 = g("O5"), c6 = g("C6");
  if (o5 !== null && c6 !== null && o5 >= 70 && c6 >= 70) {
    interactions.push({
      id: "intellect_cautious_analyst",
      title: "High-Rigor Conceptual Analyst (Intellect × Cautiousness)",
      observation: `Elevated Intellect (${o5}%) paired with Cautiousness (${c6}%) favors deep first-principles stress-testing before committing publicly.`,
      strength: "Catches structural flaws early and builds unusually durable technical arguments.",
      blindSpot: "Analysis cycles can run long on reversible decisions where a quick experiment costs less.",
      communicationNote: "Share partial conclusions labeled with confidence level instead of waiting for certainty.",
      decisionReflection: "Distinguish one-way doors that earn rigor from two-way doors that reward speed.",
      evidence: [
        makeEvidence("OPENNESS", o5, "neo_int_analyst", locale, "O5"),
        makeEvidence("CONSCIENTIOUSNESS", c6, "neo_int_analyst", locale, "C6"),
      ],
    });
  }

  // E3 Assertiveness × A4 Cooperation
  const a4 = g("A4");
  if (e3 !== null && a4 !== null && e3 >= 70 && a4 <= 40) {
    interactions.push({
      id: "assertive_unfiltered",
      title: "Direct Challenge Style (Assertiveness × Low Cooperation)",
      observation: `High Assertiveness (${e3}%) with low Cooperation (${a4}%) signals comfort with blunt disagreement and direct course-correction.`,
      strength: "Surfaces flaws quickly without passive politeness slowing decisions.",
      blindSpot: "Can trigger defensive reactions that bury valid substance.",
      communicationNote: "Paraphrase the other side's core constraint once before presenting your rebuttal.",
      decisionReflection: "Separate rigor on the problem from unnecessary friction with the person.",
      evidence: [
        makeEvidence("EXTRAVERSION", e3, "neo_int_challenge", locale, "E3"),
        makeEvidence("AGREEABLENESS", a4, "neo_int_challenge", locale, "A4"),
      ],
    });
  } else if (e3 !== null && a4 !== null && e3 <= 40 && a4 >= 70) {
    interactions.push({
      id: "diplomatic_accommodator",
      title: "Diplomatic Stabilizer (Low Assertiveness × High Cooperation)",
      observation: `Restrained Assertiveness (${e3}%) paired with high Cooperation (${a4}%) prioritizes harmony and careful listening.`,
      strength: "De-escalates tense rooms and preserves durable working trust.",
      blindSpot: "Critical objections may stay unvoiced until compromises harden.",
      communicationNote: "Put written objections on the table early before group momentum locks in.",
      decisionReflection: "Notice when agreement feels easier than clarity.",
      evidence: [
        makeEvidence("EXTRAVERSION", e3, "neo_int_diplomat", locale, "E3"),
        makeEvidence("AGREEABLENESS", a4, "neo_int_diplomat", locale, "A4"),
      ],
    });
  }

  // N1 Anxiety × C1 Self-Efficacy
  const n1 = g("N1"), c1 = g("C1");
  if (n1 !== null && c1 !== null && n1 >= 65 && c1 >= 65) {
    interactions.push({
      id: "vigilant_capable",
      title: "Vigilant High-Competence Tension (Anxiety × Self-Efficacy)",
      observation: `You pair high Anxiety (${n1}%) with strong Self-Efficacy (${c1}%), combining genuine capability with relentless threat scanning.`,
      strength: "Anticipates edge cases while executing solutions competently.",
      blindSpot: "Internal pressure can stay elevated even when outcomes are safely on track.",
      communicationNote: "Define objective 'good enough' checkpoints aloud with stakeholders.",
      decisionReflection: "Check whether worry reflects real risk or perfectionist habit.",
      evidence: [
        makeEvidence("NEUROTICISM", n1, "neo_int_vigilant_capable", locale, "N1"),
        makeEvidence("CONSCIENTIOUSNESS", c1, "neo_int_vigilant_capable", locale, "C1"),
      ],
    });
  } else if (n1 !== null && n1 >= 65 && (g("N4") ?? 0) >= 65) {
    interactions.push({
      id: "cautious_scrutiny_sensitivity",
      title: "Scrutiny-Sensitive Vigilance (Anxiety × Self-Consciousness)",
      observation: `Elevated Anxiety (${n1}%) alongside Self-Consciousness (${g("N4")}%) heightens alertness to evaluation and unscripted exposure.`,
      strength: "Strong preparation and sensitivity to audience expectations.",
      blindSpot: "Delaying visibility until work feels bulletproof can forfeit timely feedback.",
      communicationNote: "Use short written notes or smaller trusted reviews before wide broadcasts.",
      decisionReflection: "Ask what concrete evidence supports the feared judgment.",
      evidence: [
        makeEvidence("NEUROTICISM", n1, "neo_int_scrutiny", locale, "N1"),
        makeEvidence("NEUROTICISM", g("N4"), "neo_int_scrutiny", locale, "N4"),
      ],
    });
  }

  // O1 Imagination × C2 Orderliness
  const o1 = g("O1"), c2 = g("C2");
  if (o1 !== null && c2 !== null && o1 >= 70 && c2 <= 40) {
    interactions.push({
      id: "creative_divergence",
      title: "Unconstrained Ideator (Imagination × Low Orderliness)",
      observation: `High Imagination (${o1}%) with flexible Orderliness (${c2}%) favors broad exploration over rigid systems.`,
      strength: "Breaks stale patterns rapidly in early conceptual stages.",
      blindSpot: "Open loops multiply unless constrained to explicit finish lines.",
      communicationNote: "Separate brainstorming notes from committed execution checklists.",
      decisionReflection: "Cap active experiments before generating fresh concepts.",
      evidence: [
        makeEvidence("OPENNESS", o1, "neo_int_ideator", locale, "O1"),
        makeEvidence("CONSCIENTIOUSNESS", c2, "neo_int_ideator", locale, "C2"),
      ],
    });
  }

  // Pick 4 tailored 6-field experiments based on live facet triggers
  const expIds: Array<{ id: string; facet: string; domain: string }> = [];
  if (interactions.some((i) => i.id === "ext_warm_connector")) {
    expIds.push({ id: "exp_warmth_direct_ask", facet: "E1", domain: "EXTRAVERSION" });
  }
  if (interactions.some((i) => i.id === "ext_assertive_driver")) {
    expIds.push({ id: "exp_quiet_voice_prompt", facet: "E3", domain: "EXTRAVERSION" });
  }
  if ((a4 ?? 50) <= 40) expIds.push({ id: "exp_paraphrase_before_objection", facet: "A4", domain: "AGREEABLENESS" });
  if ((a4 ?? 50) >= 70) expIds.push({ id: "exp_warmth_boundary_draft", facet: "A4", domain: "AGREEABLENESS" });
  if ((n1 ?? 50) >= 65) expIds.push({ id: "exp_written_cooldown_15m", facet: "N1", domain: "NEUROTICISM" });
  if ((c6 ?? 50) >= 70) expIds.push({ id: "exp_reversible_timebox", facet: "C6", domain: "CONSCIENTIOUSNESS" });
  if ((o5 ?? 50) >= 70) expIds.push({ id: "exp_assumption_stress_test", facet: "O5", domain: "OPENNESS" });
  if ((o1 ?? 50) >= 70 && (c2 ?? 50) <= 45) expIds.push({ id: "exp_one_artifact_cap", facet: "O1", domain: "OPENNESS" });
  if ((e2 ?? 50) <= 35) expIds.push({ id: "exp_midweek_written_note", facet: "E2", domain: "EXTRAVERSION" });
  if ((g("N4") ?? 50) >= 65) expIds.push({ id: "exp_low_stakes_exposure", facet: "N4", domain: "NEUROTICISM" });
  if ((g("E4") ?? 50) >= 75) expIds.push({ id: "exp_energy_audit_2x2", facet: "E4", domain: "EXTRAVERSION" });
  if ((g("C4") ?? 50) >= 75) expIds.push({ id: "exp_values_alignment_check", facet: "C4", domain: "CONSCIENTIOUSNESS" });

  // Deduplicate and pad to 4 using core evidence-linked fallbacks
  const pickedIds = new Set<string>();
  const developmentPlaybook: StructuredExperiment[] = [];
  for (const cand of expIds) {
    if (pickedIds.has(cand.id) || developmentPlaybook.length >= 4) continue;
    pickedIds.add(cand.id);
    developmentPlaybook.push(
      instantiateExperiment(
        cand.id,
        [makeEvidence(cand.domain, g(cand.facet), `playbook_${cand.id}`, locale, cand.facet)],
        locale
      )
    );
  }
  if (developmentPlaybook.length < 4 && highestFacets[0]) {
    const hf = highestFacets[0];
    if (!pickedIds.has("exp_values_alignment_check")) {
      developmentPlaybook.push(
        instantiateExperiment(
          "exp_values_alignment_check",
          [makeEvidence(hf.domain, hf.score, "playbook_fallback_alignment", locale, hf.facetCode)],
          locale
        )
      );
    }
  }

  const divergentCount = domainAnalyses.filter((d) => d.isDivergentWithinDomain).length;
  const sortedDomains = [...domainAnalyses]
    .filter((d) => d.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const topDomain = sortedDomains[0];
  const lowDomain = sortedDomains[sortedDomains.length - 1];

  const executiveSummary =
    topDomain && lowDomain
      ? `Your highest domain is ${topDomain.label} (${topDomain.score}%) and lowest is ${lowDomain.label} (${lowDomain.score}%). Across 30 facets, ${divergentCount} domain(s) show a divergent internal spread (≥25 pts) where broad trait labels alone would blur distinct habits. Peak facets: ${highestFacets
          .slice(0, 3)
          .map((f) => `${f.facetLabel} (${f.facetCode} ${f.score}%)`)
          .join(", ")}.`
      : "Complete at least 80% of items per domain to generate a complete 30-facet executive synthesis.";

  const communicationPreferences = [
    (e1 ?? 50) >= 65
      ? `Warmth-first entry (E1 ${e1}%): naturally opens exchanges through rapport and psychological ease.`
      : `Task-first entry (E1 ${e1}%): opens exchanges directly with purpose and concise framing.`,
    (e3 ?? 50) >= 65
      ? `Directive pacing (E3 ${e3}%): comfortable steering agendas and naming next steps aloud.`
      : `Consultative pacing (E3 ${e3}%): lets others finish framing before adding measured input.`,
    (a4 ?? 50) >= 65
      ? `Collaborative repair (A4 ${a4}%): favors de-escalation and mutually acceptable wording.`
      : `Direct candor (A4 ${a4}%): prefers naming friction plainly over smoothing it over.`,
  ];

  const decisionReflections = [
    (c6 ?? 50) >= 65
      ? `Deliberate pre-check (C6 ${c6}%): prefers evaluating downside scenarios before commitment.`
      : `Iterative bias (C6 ${c6}%): prefers committing quickly and adjusting from real feedback.`,
    (o5 ?? 50) >= 65
      ? `Conceptual framing (O5 ${o5}%): zooms out to underlying models before picking tactics.`
      : `Concrete framing (O5 ${o5}%): anchors immediately in practical facts and proven steps.`,
    (n1 ?? 50) >= 65
      ? `Risk-alert lens (N1 ${n1}%): scans edge cases rapidly — verify probability before delaying.`
      : `Steady tolerance (N1 ${n1}%): handles uncertainty calmly — double-check missed early signals.`,
  ];

  return {
    instrumentId: IPIP_NEO_120_METADATA.instrumentId,
    reportVersion: NEO120_REPORT_VERSION,
    locale,
    overallStatus: snapshot.overallStatus,
    scaleDisclaimer: IPIP_NEO_120_METADATA.scaleDisclaimer,
    reproducibilityDigest: snapshot.reproducibilityDigest,
    executiveSummary,
    domainAnalyses,
    facetAnalyses,
    highestFacets,
    lowestFacets,
    mixedTraitInteractions: interactions,
    communicationPreferences,
    decisionReflections,
    developmentPlaybook,
  };
}

export interface SyntheticNeo120Persona {
  id: "warm-connector" | "assertive-driver" | "analytical-sentinel";
  label: string;
  tagline: string;
  description: string;
  facetTargets: Record<string, number>; // 1..5 keyed target (auto-inverted for '-' items)
}

/**
 * Three synthetic IPIP-NEO-120 personas demonstrating why 30-facet profiles
 * differentiate individuals with identical broad domain scores:
 * - `warm-connector` & `assertive-driver` BOTH average Extraversion = 79%!
 */
export const SYNTHETIC_NEO120_PERSONAS: SyntheticNeo120Persona[] = [
  {
    id: "warm-connector",
    label: "Person A — Warm Connector",
    tagline: "High Extraversion (79%) driven by Friendliness & Gregariousness",
    description:
      "Sociable, enthusiastic, and harmony-leaning. Generates energy through rapport, warmth, and group inclusion.",
    facetTargets: {
      N1: 2, N2: 2, N3: 2, N4: 2, N5: 3, N6: 2,
      E1: 5, E2: 5, E3: 3, E4: 4, E5: 3, E6: 5, // sum = 25/30 -> mean 4.17 -> 79%!
      O1: 4, O2: 4, O3: 4, O4: 4, O5: 3, O6: 4,
      A1: 5, A2: 4, A3: 5, A4: 5, A5: 4, A6: 5,
      C1: 4, C2: 3, C3: 4, C4: 3, C5: 3, C6: 3,
    },
  },
  {
    id: "assertive-driver",
    label: "Person B — Assertive Driver",
    tagline: "Identical Extraversion (79%) driven by Assertiveness & Activity Level",
    description:
      "Outcome-focused, fast-paced, and candid. Identical broad Extraversion domain average, opposite interpersonal texture.",
    facetTargets: {
      N1: 2, N2: 3, N3: 1, N4: 1, N5: 3, N6: 1,
      E1: 3, E2: 3, E3: 5, E4: 5, E5: 4, E6: 5, // sum = 25/30 -> mean 4.17 -> EXACT SAME 79%!
      O1: 3, O2: 2, O3: 2, O4: 4, O5: 4, O6: 3,
      A1: 2, A2: 3, A3: 2, A4: 2, A5: 2, A6: 2,
      C1: 5, C2: 4, C3: 4, C4: 5, C5: 5, C6: 3,
    },
  },
  {
    id: "analytical-sentinel",
    label: "Person C — Analytical Sentinel",
    tagline: "Low Extraversion (25%) with Peak Intellect, Cautiousness & Vigilance",
    description:
      "Reflective, independent, and deeply systematic. Thrives in quiet deep work with high sensitivity to error and scrutiny.",
    facetTargets: {
      N1: 4, N2: 2, N3: 3, N4: 4, N5: 2, N6: 3,
      E1: 2, E2: 1, E3: 2, E4: 2, E5: 2, E6: 3, // sum = 12/30 -> mean 2.00 -> 25%
      O1: 4, O2: 4, O3: 3, O4: 2, O5: 5, O6: 4,
      A1: 3, A2: 5, A3: 3, A4: 4, A5: 4, A6: 3,
      C1: 4, C2: 5, C3: 5, C4: 4, C5: 4, C6: 5,
    },
  },
];

export function buildPersonaNeo120Responses(
  persona: SyntheticNeo120Persona
): Record<string, number> {
  const answers: Record<string, number> = {};
  for (const item of IPIP_NEO_120_ITEMS) {
    const target = persona.facetTargets[item.facetCode] ?? 3;
    answers[item.id] = item.keyed === "+" ? target : 6 - target;
  }
  return answers;
}

export function buildPersonaNeo120Report(
  personaId: SyntheticNeo120Persona["id"],
  locale: "en" | "es" = "en"
): { persona: SyntheticNeo120Persona; snapshot: IpipNeo120FacetSnapshot; report: Neo120Report } {
  const persona =
    SYNTHETIC_NEO120_PERSONAS.find((p) => p.id === personaId) ||
    SYNTHETIC_NEO120_PERSONAS[0];
  const snapshot = scoreIpipNeo120Facets(buildPersonaNeo120Responses(persona));
  const report = buildIpipNeo120Report(snapshot, locale);
  return { persona, snapshot, report };
}
