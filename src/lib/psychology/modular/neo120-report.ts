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
import {
  DOMAIN_LABELS,
  FACET_COPY_EN,
  FACET_COPY_ES,
  LOCALE_STRINGS,
  NEO120_LOCALIZATION_STATUS,
  NEO120_THRESHOLD_CONVENTIONS,
  UNCERTAINTY_NOTES,
  formatDomainSummary,
  formatExecutiveSummary,
  type Neo120Locale,
} from "@/lib/psychology/modular/neo120-locales";
import {
  CHAPTER_DEFS,
  COVER_TITLES,
  DOMAIN_HIDDEN_COSTS,
  type ChapterTocDef,
} from "@/lib/psychology/modular/neo120-wave5-locales";
import {
  selectDossierVisuals,
  type BigFiveDomainId,
  type Neo120DossierVisuals,
  type SculptureAssetOrigin,
  type SculptureEntry,
} from "@/lib/psychology/modular/sculpture-selector";

export const NEO120_REPORT_VERSION = "neo120-exp-3.0.0";

export interface Neo120CommissionedCover {
  editorialTitle: string;
  subtitle: string;
  openingObservation: string;
  materialComposition: string;
  sculpture: SculptureEntry;
  reportId: string;
  shareSafeHeadline: string;
}

export interface Neo120ExecutiveSnapshot {
  sixtySecondSummary: string;
  dominantSignal: string;
  primaryTension: string;
  balancedCount: number;
  highCount: number;
  lowCount: number;
}

export interface Neo120HiddenCostItem {
  domainId: BigFiveDomainId;
  domainLabel: string;
  score: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
  headline: string;
  strengthState: string;
  overextendedState: string;
  whatToWatchFor: string;
  strengthAsset: string;
  overextendedAsset: string;
  strengthAlt: string;
  overextendedAlt: string;
  materialLabel: string;
  overextendedOrigin: SculptureAssetOrigin;
  evidence: EvidenceReference[];
}

export interface Neo120FinnReflections {
  level1Anchors: string[];
  level2Hypotheses: string[];
}

export interface Neo120PressureProfile {
  summary: string;
  adaptiveResponse: string;
  stretchSignals: string;
  recoveryCue: string;
  evidence: EvidenceReference[];
  plate: SculptureEntry;
}

export interface Neo120ModularChapterPreview {
  directlyAssessedSummary: string;
  evidence: EvidenceReference[];
  moduleDisclosure: string;
  plate: SculptureEntry;
}

export interface Neo120ModularChapters {
  relationships: Neo120ModularChapterPreview;
  motivations: Neo120ModularChapterPreview;
}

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
  locale: Neo120Locale;
  overallStatus: IpipNeo120FacetSnapshot["overallStatus"];
  scaleDisclaimer: string;
  thresholdDisclosure: string;
  localizationStatus: typeof NEO120_LOCALIZATION_STATUS;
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
  visuals: Neo120DossierVisuals;
  commissionedCover: Neo120CommissionedCover;
  executiveSnapshot: Neo120ExecutiveSnapshot;
  hiddenCosts: Neo120HiddenCostItem[];
  finnReflections: Neo120FinnReflections;
  pressureProfile: Neo120PressureProfile;
  modularChapters: Neo120ModularChapters;
  chapters: ChapterTocDef[];
}

function makeEvidence(
  domain: string,
  score: number | null,
  ruleId: string,
  locale: Neo120Locale,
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
    uncertaintyNote: UNCERTAINTY_NOTES[locale],
  };
}

export function neo120BandOf(
  score: number | null
): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= NEO120_THRESHOLD_CONVENTIONS.highMinInclusive) return "high";
  if (score <= NEO120_THRESHOLD_CONVENTIONS.lowMaxInclusive) return "low";
  return "balanced";
}

function getFacetScore(snapshot: IpipNeo120FacetSnapshot, code: string): number | null {
  return snapshot.facets.find((f) => f.facetCode === code)?.score ?? null;
}

export function buildIpipNeo120Report(
  snapshot: IpipNeo120FacetSnapshot,
  locale: Neo120Locale = "en"
): Neo120Report {
  const dict = locale === "es" ? FACET_COPY_ES : FACET_COPY_EN;
  const strings = LOCALE_STRINGS[locale];
  const domainLabels = DOMAIN_LABELS[locale];

  const facetAnalyses: Neo120FacetInsight[] = snapshot.facets.map((f) => {
    const band = neo120BandOf(f.score);
    const copy = dict[f.facetCode];
    const facetLabel = copy?.label ?? f.facetLabel;

    if (band === "insufficient_information" || !copy) {
      return {
        facetCode: f.facetCode,
        facetLabel,
        domain: f.domain,
        score: null,
        rawMean: null,
        band: "insufficient_information",
        interpretation: strings.insufficientFacet,
        strength: strings.unavailableStrength,
        blindSpot: strings.unavailableBlindSpot,
        evidence: makeEvidence(
          f.domain,
          null,
          `facet_${f.facetCode.toLowerCase()}_insufficient`,
          locale,
          f.facetCode,
          "insufficient_information"
        ),
      };
    }

    const interpretation =
      band === "high" ? copy.high : band === "low" ? copy.low : copy.balanced;
    const strength =
      band === "high"
        ? copy.strengthHigh
        : band === "low"
          ? copy.strengthLow
          : copy.strengthBalanced;
    const blindSpot =
      band === "high"
        ? copy.blindSpotHigh
        : band === "low"
          ? copy.blindSpotLow
          : copy.blindSpotBalanced;

    return {
      facetCode: f.facetCode,
      facetLabel,
      domain: f.domain,
      score: f.score,
      rawMean: f.rawMean,
      band,
      interpretation,
      strength,
      blindSpot,
      evidence: makeEvidence(
        f.domain,
        f.score,
        `facet_${f.facetCode.toLowerCase()}_${band}`,
        locale,
        f.facetCode
      ),
    };
  });

  const domainAnalyses: Neo120DomainAnalysis[] = snapshot.domains.map((d) => {
    const domainLabel = domainLabels[d.id] ?? d.label;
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

    const highestLocalizedLabel = highestFacet
      ? dict[highestFacet.facetCode]?.label ?? highestFacet.facetLabel
      : null;
    const lowestLocalizedLabel = lowestFacet
      ? dict[lowestFacet.facetCode]?.label ?? lowestFacet.facetLabel
      : null;

    const summary = formatDomainSummary(
      locale,
      domainLabel,
      d.score,
      spread,
      isDivergentWithinDomain,
      highestLocalizedLabel,
      highestFacet?.facetCode ?? null,
      highestFacet?.score ?? null,
      lowestLocalizedLabel,
      lowestFacet?.facetCode ?? null,
      lowestFacet?.score ?? null
    );

    return {
      domainId: d.id,
      label: domainLabel,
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
        `domain_${d.id.toLowerCase()}_${isDivergentWithinDomain ? "divergent" : d.score === null ? "insufficient" : "consistent"}`,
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
  const es = locale === "es";

  // Within-Extraversion Split: Warmth/Gregariousness vs Assertiveness/Activity
  const e1 = g("E1"), e2 = g("E2"), e3 = g("E3"), e4 = g("E4");
  if (e1 !== null && e2 !== null && e3 !== null && e4 !== null) {
    const socialWarmth = Math.round((e1 + e2) / 2);
    const assertiveDrive = Math.round((e3 + e4) / 2);
    if (socialWarmth - assertiveDrive >= 20) {
      interactions.push({
        id: "ext_warm_connector",
        title: es
          ? "Perfil de Conector Cálido (Cordialidad > Asertividad)"
          : "Sociable Connector Profile (Warmth > Assertiveness)",
        observation: es
          ? `Dentro de Extraversión, Cordialidad (${e1}/100) y Gregarismo (${e2}/100) superan ampliamente a Asertividad (${e3}/100) y Nivel de Actividad (${e4}/100). Dinamizas equipos mediante cercanía e inclusión antes que dirigiendo el turno.`
          : `Inside Extraversion, Friendliness (${e1}/100) and Gregariousness (${e2}/100) substantially exceed Assertiveness (${e3}/100) and Activity Level (${e4}/100). You energize groups through approachability and inclusion rather than commanding the floor.`,
        strength: es
          ? "Genera comodidad psicológica rápida e integra voces diversas."
          : "Creates immediate psychological ease and draws diverse voices into collaboration.",
        blindSpot: es
          ? "Las decisiones pueden quedar abiertas cuando el grupo necesita una directriz firme."
          : "Decisions can stay soft or open-ended when a group needs a single firm directive.",
        communicationNote: es
          ? "Cierra los encuentros cálidos con responsable y plazo explícitos."
          : "People remember how welcome they felt in conversation; close with explicit ownership.",
        decisionReflection: es
          ? "Evalúa si buscar consenso protege la calidad o pospone una decisión nítida."
          : "Check whether consensus-seeking is protecting quality or simply postponing a crisp call.",
        evidence: [
          makeEvidence("EXTRAVERSION", e1, "neo_int_warm_connector", locale, "E1"),
          makeEvidence("EXTRAVERSION", e2, "neo_int_warm_connector", locale, "E2"),
          makeEvidence("EXTRAVERSION", e3, "neo_int_warm_connector", locale, "E3"),
        ],
      });
    } else if (assertiveDrive - socialWarmth >= 20) {
      interactions.push({
        id: "ext_assertive_driver",
        title: es
          ? "Perfil de Impulsor Asertivo (Ritmo Directivo > Calidez Social)"
          : "Assertive Driver Profile (Directive Pace > Social Warmth)",
        observation: es
          ? `Dentro de Extraversión, Asertividad (${e3}/100) y Nivel de Actividad (${e4}/100) superan con claridad a Cordialidad (${e1}/100) y Gregarismo (${e2}/100). Tu energía se canaliza hacia resultados y ritmo antes que hacia charla social.`
          : `Inside Extraversion, Assertiveness (${e3}/100) and Activity Level (${e4}/100) strongly outpace Friendliness (${e1}/100) and Gregariousness (${e2}/100). Your outward energy channels into steering outcomes and maintaining tempo rather than small talk.`,
        strength: es
          ? "Rompe bloqueos con rapidez y sostiene ejecución ágil en reuniones ambiguas."
          : "Breaks stalemates quickly and drives high-tempo execution in ambiguous meetings.",
        blindSpot: es
          ? "La franqueza y la velocidad pueden dejar sin espacio a colaboradores más pausados."
          : "Directness and speed can unintentionally leave quieter collaborators feeling unheard.",
        communicationNote: es
          ? "Acompaña cada directriz clara con una pausa real de escucha antes de cerrar."
          : "Pair crisp directives with one genuine listening pause before finalizing.",
        decisionReflection: es
          ? "Pregunta si la sala coincidió genuinamente o simplemente cedió ante tu impulso."
          : "Ask whether the room genuinely agreed or simply yielded to your momentum.",
        evidence: [
          makeEvidence("EXTRAVERSION", e3, "neo_int_assertive_driver", locale, "E3"),
          makeEvidence("EXTRAVERSION", e4, "neo_int_assertive_driver", locale, "E4"),
          makeEvidence("EXTRAVERSION", e1, "neo_int_assertive_driver", locale, "E1"),
        ],
      });
    }
  }

  // Quiet Commander: Low overall social affiliation + high Assertiveness
  if (e1 !== null && e2 !== null && e3 !== null && e1 <= 40 && e2 <= 40 && e3 >= 65) {
    interactions.push({
      id: "quiet_commander_split",
      title: es
        ? "Liderazgo Directo de Baja Sociabilidad (Asertividad Alta / Gregarismo Bajo)"
        : "Selective Directive Leadership (High Assertiveness / Low Affiliation)",
      observation: es
        ? `Tu Asertividad (${e3}/100) es elevada mientras Cordialidad (${e1}/100) y Gregarismo (${e2}/100) permanecen contenidos. Tomas mando con naturalidad en decisiones críticas sin necesitar interacción constante.`
        : `Your Assertiveness (${e3}/100) stands elevated while Friendliness (${e1}/100) and Gregariousness (${e2}/100) stay restrained. You take charge cleanly during critical calls without relying on constant group energy.`,
      strength: es
        ? "Autoridad serena y claridad enfocada en objetivos concretos."
        : "Composed authority and sharply focused goal direction.",
      blindSpot: es
        ? "Tu reserva social puede malinterpretarse como distancia o desinterés."
        : "Reserved warmth can be misread as detachment during informal alignment.",
      communicationNote: es
        ? "Explicita el contexto breve detrás de tus decisiones para quienes valoran cercanía."
        : "Share a brief line of personal context so teams read direction as supportive.",
      decisionReflection: es
        ? "Comprueba si la falta de charla informal oculta objeciones silenciosas."
        : "Check whether skipping informal check-ins hides quiet dissent.",
      evidence: [
        makeEvidence("EXTRAVERSION", e3, "neo_int_quiet_commander", locale, "E3"),
        makeEvidence("EXTRAVERSION", e1, "neo_int_quiet_commander", locale, "E1"),
        makeEvidence("EXTRAVERSION", e2, "neo_int_quiet_commander", locale, "E2"),
      ],
    });
  }

  // O5 Intellect × C6 Cautiousness
  const o5 = g("O5"), c6 = g("C6");
  if (o5 !== null && c6 !== null && o5 >= 70 && c6 >= 70) {
    interactions.push({
      id: "intellect_cautious_analyst",
      title: es
        ? "Analista Conceptual de Alto Rigor (Intelecto × Cautela)"
        : "High-Rigor Conceptual Analyst (Intellect × Cautiousness)",
      observation: es
        ? `Intelecto elevado (${o5}/100) junto con Cautela (${c6}/100) favorece someter cada hipótesis a prueba desde primeros principios antes de comprometerte públicamente.`
        : `Elevated Intellect (${o5}/100) paired with Cautiousness (${c6}/100) favors deep first-principles stress-testing before committing publicly.`,
      strength: es
        ? "Detecta fallos estructurales temprano y construye argumentos sólidos."
        : "Catches structural flaws early and builds unusually durable technical arguments.",
      blindSpot: es
        ? "El análisis puede alargarse en decisiones reversibles donde probar cuesta menos."
        : "Analysis cycles can run long on reversible decisions where a quick experiment costs less.",
      communicationNote: es
        ? "Comparte conclusiones parciales con tu nivel de confianza sin esperar certeza total."
        : "Share partial conclusions labeled with confidence level instead of waiting for certainty.",
      decisionReflection: es
        ? "Distingue decisiones irreversibles que exigen rigor de las reversibles que premian velocidad."
        : "Distinguish one-way doors that earn rigor from two-way doors that reward speed.",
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
      title: es
        ? "Estilo de Desafío Directo (Asertividad × Baja Cooperación)"
        : "Direct Challenge Style (Assertiveness × Low Cooperation)",
      observation: es
        ? `Alta Asertividad (${e3}/100) con baja Cooperación (${a4}/100) refleja comodidad con el desacuerdo franco y la corrección directa.`
        : `High Assertiveness (${e3}/100) with low Cooperation (${a4}/100) signals comfort with blunt disagreement and direct course-correction.`,
      strength: es
        ? "Expone fallos con rapidez sin rodeos de cortesía pasiva."
        : "Surfaces flaws quickly without passive politeness slowing decisions.",
      blindSpot: es
        ? "Puede activar respuestas defensivas que opacan argumentos válidos."
        : "Can trigger defensive reactions that bury valid substance.",
      communicationNote: es
        ? "Resume una vez la restricción clave del otro antes de presentar tu réplica."
        : "Paraphrase the other side's core constraint once before presenting your rebuttal.",
      decisionReflection: es
        ? "Separa rigor sobre el problema de fricción innecesaria con la persona."
        : "Separate rigor on the problem from unnecessary friction with the person.",
      evidence: [
        makeEvidence("EXTRAVERSION", e3, "neo_int_challenge", locale, "E3"),
        makeEvidence("AGREEABLENESS", a4, "neo_int_challenge", locale, "A4"),
      ],
    });
  } else if (e3 !== null && a4 !== null && e3 <= 40 && a4 >= 70) {
    interactions.push({
      id: "diplomatic_accommodator",
      title: es
        ? "Estabilizador Diplomático (Baja Asertividad × Alta Cooperación)"
        : "Diplomatic Stabilizer (Low Assertiveness × High Cooperation)",
      observation: es
        ? `Asertividad contenida (${e3}/100) junto con alta Cooperación (${a4}/100) prioriza la armonía y la escucha cuidada.`
        : `Restrained Assertiveness (${e3}/100) paired with high Cooperation (${a4}/100) prioritizes harmony and careful listening.`,
      strength: es
        ? "Desactiva salas tensas y protege la confianza operativa duradera."
        : "De-escalates tense rooms and preserves durable working trust.",
      blindSpot: es
        ? "Las objeciones clave pueden callarse hasta que el acuerdo ya se cerró."
        : "Critical objections may stay unvoiced until compromises harden.",
      communicationNote: es
        ? "Aporta objeciones por escrito temprano antes de que el consenso se cierre."
        : "Put written objections on the table early before group momentum locks in.",
      decisionReflection: es
        ? "Observa cuándo acordar se siente más fácil que precisar."
        : "Notice when agreement feels easier than clarity.",
      evidence: [
        makeEvidence("EXTRAVERSION", e3, "neo_int_diplomat", locale, "E3"),
        makeEvidence("AGREEABLENESS", a4, "neo_int_diplomat", locale, "A4"),
      ],
    });
  }

  // N1 Anxiety × C1 Self-Efficacy
  const n1 = g("N1"), n4 = g("N4"), c1 = g("C1");
  if (n1 !== null && c1 !== null && n1 >= 65 && c1 >= 65) {
    interactions.push({
      id: "vigilant_capable",
      title: es
        ? "Tensión de Alta Competencia Vigilante (Ansiedad × Autoeficacia)"
        : "Vigilant High-Competence Tension (Anxiety × Self-Efficacy)",
      observation: es
        ? `Combinas alta Ansiedad (${n1}/100) con fuerte Autoeficacia (${c1}/100), uniendo capacidad sólida con monitoreo constante de riesgos.`
        : `You pair high Anxiety (${n1}/100) with strong Self-Efficacy (${c1}/100), combining genuine capability with relentless threat scanning.`,
      strength: es
        ? "Anticipa casos límite mientras ejecuta soluciones con solvencia."
        : "Anticipates edge cases while executing solutions competently.",
      blindSpot: es
        ? "La presión interna puede mantenerse alta incluso con resultados encaminados."
        : "Internal pressure can stay elevated even when outcomes are safely on track.",
      communicationNote: es
        ? "Acuerda criterios objetivos de 'suficientemente bueno' con tus aliados."
        : "Define objective 'good enough' checkpoints aloud with stakeholders.",
      decisionReflection: es
        ? "Verifica si la alerta responde a riesgo real o a hábito perfeccionista."
        : "Check whether worry reflects real risk or perfectionist habit.",
      evidence: [
        makeEvidence("NEUROTICISM", n1, "neo_int_vigilant_capable", locale, "N1"),
        makeEvidence("CONSCIENTIOUSNESS", c1, "neo_int_vigilant_capable", locale, "C1"),
      ],
    });
  } else if (n1 !== null && n4 !== null && n1 >= 65 && n4 >= 65) {
    interactions.push({
      id: "cautious_scrutiny_sensitivity",
      title: es
        ? "Vigilancia Sensible al Escrutinio (Ansiedad × Autoconciencia)"
        : "Scrutiny-Sensitive Vigilance (Anxiety × Self-Consciousness)",
      observation: es
        ? `Ansiedad elevada (${n1}/100) junto con Autoconciencia (${n4}/100) intensifica la alerta ante evaluación o exposición improvisada.`
        : `Elevated Anxiety (${n1}/100) alongside Self-Consciousness (${n4}/100) heightens alertness to evaluation and unscripted exposure.`,
      strength: es
        ? "Preparación cuidada y sensibilidad ante expectativas de la audiencia."
        : "Strong preparation and sensitivity to audience expectations.",
      blindSpot: es
        ? "Retrasar visibilidad hasta sentir blindaje total puede frenar feedback temprano."
        : "Delaying visibility until work feels bulletproof can forfeit timely feedback.",
      communicationNote: es
        ? "Usa notas breves por escrito o revisiones pequeñas antes de anuncios amplios."
        : "Use short written notes or smaller trusted reviews before wide broadcasts.",
      decisionReflection: es
        ? "Pregúntate qué evidencia concreta respalda el juicio temido."
        : "Ask what concrete evidence supports the feared judgment.",
      evidence: [
        makeEvidence("NEUROTICISM", n1, "neo_int_scrutiny", locale, "N1"),
        makeEvidence("NEUROTICISM", n4, "neo_int_scrutiny", locale, "N4"),
      ],
    });
  }

  // O1 Imagination × C2 Orderliness
  const o1 = g("O1"), c2 = g("C2");
  if (o1 !== null && c2 !== null && o1 >= 70 && c2 <= 40) {
    interactions.push({
      id: "creative_divergence",
      title: es
        ? "Ideador sin Restricciones (Imaginación × Orden Flexible)"
        : "Unconstrained Ideator (Imagination × Low Orderliness)",
      observation: es
        ? `Alta Imaginación (${o1}/100) con Orden flexible (${c2}/100) favorece la exploración amplia sobre sistemas rígidos.`
        : `High Imagination (${o1}/100) with flexible Orderliness (${c2}/100) favors broad exploration over rigid systems.`,
      strength: es
        ? "Rompe patrones estancados rápidamente en fases conceptuales iniciales."
        : "Breaks stale patterns rapidly in early conceptual stages.",
      blindSpot: es
        ? "Los bucles abiertos se multiplican si no se fijan líneas explícitas de cierre."
        : "Open loops multiply unless constrained to explicit finish lines.",
      communicationNote: es
        ? "Separa notas de ideación de listas comprometidas de ejecución."
        : "Separate brainstorming notes from committed execution checklists.",
      decisionReflection: es
        ? "Limita los experimentos activos antes de abrir conceptos nuevos."
        : "Cap active experiments before generating fresh concepts.",
      evidence: [
        makeEvidence("OPENNESS", o1, "neo_int_ideator", locale, "O1"),
        makeEvidence("CONSCIENTIOUSNESS", c2, "neo_int_ideator", locale, "C2"),
      ],
    });
  }

  // Balanced-profile adaptive interaction when most facets sit in the balanced 36–64 band
  const balancedCount = facetAnalyses.filter((f) => f.band === "balanced").length;
  if (interactions.length === 0 && balancedCount >= 18 && highestFacets[0] && lowestFacets[0]) {
    interactions.push({
      id: "balanced_adaptive_range",
      title: es
        ? "Rango Adaptativo Equilibrado (Modulación Contextual)"
        : "Adaptive Balanced Range (Context-Modulated Profile)",
      observation: es
        ? `${balancedCount} de las 30 facetas se sitúan en la franja equilibrada (36–64). Tus extremos relativos son ${highestFacets[0].facetLabel} (${highestFacets[0].facetCode} ${highestFacets[0].score}/100) y ${lowestFacets[0].facetLabel} (${lowestFacets[0].facetCode} ${lowestFacets[0].score}/100).`
        : `${balancedCount} of 30 facets fall inside the balanced range (36–64). Your relative anchors are ${highestFacets[0].facetLabel} (${highestFacets[0].facetCode} ${highestFacets[0].score}/100) and ${lowestFacets[0].facetLabel} (${lowestFacets[0].facetCode} ${lowestFacets[0].score}/100).`,
      strength: es
        ? "Flexibilidad para modular estilo entre contextos muy distintos sin rigidez extrema."
        : "Flexibility to modulate style across contrasting contexts without rigid extremes.",
      blindSpot: es
        ? "Los objetivos o prioridades poco explícitos pueden difuminar tu sello distintivo."
        : "Implicit priorities can occasionally blur which mode you intentionally choose to lead with.",
      communicationNote: es
        ? "Nombra explícitamente qué papel asumes al abrir cada reunión o proyecto."
        : "State explicitly which mode you are bringing when opening a project or meeting.",
      decisionReflection: es
        ? "Elige con intención si este contexto requiere velocidad o cautela."
        : "Choose deliberately whether the context rewards speed or caution.",
      evidence: [
        makeEvidence(highestFacets[0].domain, highestFacets[0].score, "neo_int_balanced", locale, highestFacets[0].facetCode),
        makeEvidence(lowestFacets[0].domain, lowestFacets[0].score, "neo_int_balanced", locale, lowestFacets[0].facetCode),
      ],
    });
  }

  // Pick up to 4 tailored 6-field experiments backed by real non-null evidence
  const expCandidates: Array<{ id: string; facet: string; domain: string }> = [];
  if (interactions.some((i) => i.id === "ext_warm_connector")) {
    expCandidates.push({ id: "exp_warmth_direct_ask", facet: "E1", domain: "EXTRAVERSION" });
  }
  if (interactions.some((i) => i.id === "ext_assertive_driver")) {
    expCandidates.push({ id: "exp_quiet_voice_prompt", facet: "E3", domain: "EXTRAVERSION" });
  }
  if (a4 !== null && a4 <= 40) expCandidates.push({ id: "exp_paraphrase_before_objection", facet: "A4", domain: "AGREEABLENESS" });
  if (a4 !== null && a4 >= 70) expCandidates.push({ id: "exp_warmth_boundary_draft", facet: "A4", domain: "AGREEABLENESS" });
  if (n1 !== null && n1 >= 65) expCandidates.push({ id: "exp_written_cooldown_15m", facet: "N1", domain: "NEUROTICISM" });
  if (c6 !== null && c6 >= 70) expCandidates.push({ id: "exp_reversible_timebox", facet: "C6", domain: "CONSCIENTIOUSNESS" });
  if (o5 !== null && o5 >= 70) expCandidates.push({ id: "exp_assumption_stress_test", facet: "O5", domain: "OPENNESS" });
  if (o1 !== null && c2 !== null && o1 >= 70 && c2 <= 45) expCandidates.push({ id: "exp_one_artifact_cap", facet: "O1", domain: "OPENNESS" });
  if (e2 !== null && e2 <= 35) expCandidates.push({ id: "exp_midweek_written_note", facet: "E2", domain: "EXTRAVERSION" });
  if (n4 !== null && n4 >= 65) expCandidates.push({ id: "exp_low_stakes_exposure", facet: "N4", domain: "NEUROTICISM" });
  if (e4 !== null && e4 >= 75) expCandidates.push({ id: "exp_energy_audit_2x2", facet: "E4", domain: "EXTRAVERSION" });
  const c4 = g("C4");
  if (c4 !== null && c4 >= 75) expCandidates.push({ id: "exp_values_alignment_check", facet: "C4", domain: "CONSCIENTIOUSNESS" });
  if (highestFacets[0]) {
    expCandidates.push({ id: "exp_decision_rationale_doc", facet: highestFacets[0].facetCode, domain: highestFacets[0].domain });
    expCandidates.push({ id: "exp_values_alignment_check", facet: highestFacets[0].facetCode, domain: highestFacets[0].domain });
  }

  const pickedIds = new Set<string>();
  const developmentPlaybook: StructuredExperiment[] = [];
  for (const cand of expCandidates) {
    const scoreVal = g(cand.facet);
    if (scoreVal === null || pickedIds.has(cand.id) || developmentPlaybook.length >= 4) continue;
    pickedIds.add(cand.id);
    developmentPlaybook.push(
      instantiateExperiment(
        cand.id,
        [makeEvidence(cand.domain, scoreVal, `playbook_${cand.id}`, locale, cand.facet)],
        locale
      )
    );
  }

  const divergentCount = domainAnalyses.filter((d) => d.isDivergentWithinDomain).length;
  const sortedDomains = [...domainAnalyses]
    .filter((d) => d.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const topDomain = sortedDomains[0];
  const lowDomain = sortedDomains[sortedDomains.length - 1];

  const executiveSummary =
    topDomain && lowDomain && topDomain.score !== null && lowDomain.score !== null && highestFacets.length > 0
      ? formatExecutiveSummary(
          locale,
          topDomain.label,
          topDomain.score,
          lowDomain.label,
          lowDomain.score,
          divergentCount,
          highestFacets
            .slice(0, 3)
            .map((f) => `${f.facetLabel} (${f.facetCode} ${f.score}/100)`)
            .join(", ")
        )
      : strings.insufficientExecutive;

  const commItem = (
    val: number | null,
    highText: string,
    balText: string,
    lowText: string,
    missingText: string
  ): string => {
    const b = neo120BandOf(val);
    if (b === "insufficient_information") return missingText;
    if (b === "high") return highText;
    if (b === "low") return lowText;
    return balText;
  };

  const communicationPreferences = [
    commItem(
      e1,
      es
        ? `Apertura basada en cercanía (E1 ${e1}/100): sueles iniciar el diálogo desde sintonía y comodidad.`
        : `Warmth-first entry (E1 ${e1}/100): opens exchanges through rapport and psychological ease.`,
      es
        ? `Apertura equilibrada (E1 ${e1}/100): combinas cordialidad breve con entrada clara al tema.`
        : `Balanced entry (E1 ${e1}/100): mixes brief warmth with concise topic framing.`,
      es
        ? `Apertura directa a la tarea (E1 ${e1}/100): entras directamente al propósito sin rodeos sociales.`
        : `Task-first entry (E1 ${e1}/100): opens directly with purpose and concise framing.`,
      es ? "E1 (Cordialidad): datos insuficientes." : "E1 (Friendliness): insufficient data."
    ),
    commItem(
      e3,
      es
        ? `Ritmo directivo (E3 ${e3}/100): guías agendas y nombras siguientes pasos con soltura.`
        : `Directive pacing (E3 ${e3}/100): comfortable steering agendas and naming next steps aloud.`,
      es
        ? `Ritmo flexible (E3 ${e3}/100): alternas entre conducir y ceder turno según haga falta.`
        : `Flexible pacing (E3 ${e3}/100): toggles between leading and yielding the floor cleanly.`,
      es
        ? `Ritmo consultivo (E3 ${e3}/100): escuchas el planteamiento completo antes de sumar criterio.`
        : `Consultative pacing (E3 ${e3}/100): listens through full framing before adding measured input.`,
      es ? "E3 (Asertividad): datos insuficientes." : "E3 (Assertiveness): insufficient data."
    ),
    commItem(
      a4,
      es
        ? `Reparación colaborativa (A4 ${a4}/100): buscas desescalada y términos compartidos.`
        : `Collaborative repair (A4 ${a4}/100): favors de-escalation and mutually acceptable wording.`,
      es
        ? `Diálogo firme y abierto (A4 ${a4}/100): escuchas con calma sin renunciar a límites clave.`
        : `Steady candid dialogue (A4 ${a4}/100): collaborates smoothly while keeping core boundaries clear.`,
      es
        ? `Franqueza directa (A4 ${a4}/100): prefieres nombrar fricciones con claridad antes que suavizarlas.`
        : `Direct candor (A4 ${a4}/100): prefers naming friction plainly over smoothing it over.`,
      es ? "A4 (Cooperación): datos insuficientes." : "A4 (Cooperation): insufficient data."
    ),
  ];

  const decisionReflections = [
    commItem(
      c6,
      es
        ? `Revisión deliberada (C6 ${c6}/100): evalúas escenarios adversos antes de comprometerte.`
        : `Deliberate pre-check (C6 ${c6}/100): evaluates downside scenarios before commitment.`,
      es
        ? `Rigor proporcional (C6 ${c6}/100): calibras cuánto analizar según reversibilidad.`
        : `Proportional rigor (C6 ${c6}/100): scales analysis depth to reversibility.`,
      es
        ? `Sesgo iterativo (C6 ${c6}/100): decides rápido y ajustas con feedback real.`
        : `Iterative bias (C6 ${c6}/100): commits quickly and adjusts from real feedback.`,
      es ? "C6 (Cautela): datos insuficientes." : "C6 (Cautiousness): insufficient data."
    ),
    commItem(
      o5,
      es
        ? `Encuadre conceptual (O5 ${o5}/100): miras modelos de fondo antes de elegir táctica.`
        : `Conceptual framing (O5 ${o5}/100): zooms out to underlying models before picking tactics.`,
      es
        ? `Encuadre mixto (O5 ${o5}/100): conectas teoría útil con pasos inmediatos.`
        : `Applied framing (O5 ${o5}/100): links practical models directly to immediate steps.`,
      es
        ? `Encuadre concreto (O5 ${o5}/100): te anclas en hechos tangibles y pasos probados.`
        : `Concrete framing (O5 ${o5}/100): anchors in practical facts and proven steps.`,
      es ? "O5 (Intelecto): datos insuficientes." : "O5 (Intellect): insufficient data."
    ),
    commItem(
      n1,
      es
        ? `Lente de alerta ante riesgo (N1 ${n1}/100): detectas casos límite rápido; contrasta probabilidad.`
        : `Risk-alert lens (N1 ${n1}/100): flags edge cases quickly; verify probability before delaying.`,
      es
        ? `Vigilancia medida (N1 ${n1}/100): ponderas riesgos plausibles sin tensión constante.`
        : `Measured risk check (N1 ${n1}/100): registers plausible risks without lingering tension.`,
      es
        ? `Tolerancia serena (N1 ${n1}/100): manejas incertidumbre con calma; revisa señales tempranas.`
        : `Steady tolerance (N1 ${n1}/100): handles uncertainty calmly; double-check early signals.`,
      es ? "N1 (Ansiedad): datos insuficientes." : "N1 (Anxiety): insufficient data."
    ),
  ];

  const visuals = selectDossierVisuals(
    domainAnalyses.map((d) => ({ domainId: d.domainId, score: d.score })),
    locale
  );

  const scoredDomains = domainAnalyses
    .filter((d): d is Neo120DomainAnalysis & { score: number } => d.score !== null)
    .sort((a, b) => b.score - a.score);
  const execTopDomain = scoredDomains[0] ?? null;
  const execLowDomain = scoredDomains[scoredDomains.length - 1] ?? null;
  const mostDivergent = [...domainAnalyses]
    .filter((d) => d.spread !== null)
    .sort((a, b) => (b.spread ?? 0) - (a.spread ?? 0))[0] ?? null;

  const coverTitle = COVER_TITLES[locale][visuals.dominantDomainId];
  const openingObservation = (() => {
    if (!execTopDomain || !execLowDomain) {
      return es
        ? "Aún faltan respuestas suficientes para redactar una observación inicial fiable."
        : "Additional item responses are needed before drafting a reliable opening observation.";
    }
    if (visuals.dominantDomainId === "BALANCED") {
      return es
        ? `Tus cinco dimensiones se mantienen dentro de la franja central (entre ${execLowDomain.score}/100 y ${execTopDomain.score}/100), lo que sugiere flexibilidad contextual en lugar de un único rasgo extremo.`
        : `All five broad dimensions sit inside the mid-band (${execLowDomain.score}/100 to ${execTopDomain.score}/100), pointing toward contextual adaptability rather than one extreme pole.`;
    }
    return es
      ? `${execTopDomain.label} (${execTopDomain.score}/100) aporta el impulso principal de tu perfil, equilibrado por ${execLowDomain.label} (${execLowDomain.score}/100). La forma en que estas tendencias se combinan importa más que cualquier etiqueta aislada.`
      : `${execTopDomain.label} (${execTopDomain.score}/100) sets the lead tone of your profile, balanced against ${execLowDomain.label} (${execLowDomain.score}/100). How these tendencies interact matters more than any single broad label.`;
  })();

  const commissionedCover: Neo120CommissionedCover = {
    editorialTitle: coverTitle.editorialTitle,
    subtitle: coverTitle.subtitle,
    openingObservation,
    materialComposition: visuals.materialComposition,
    sculpture: visuals.coverSculpture,
    reportId: `PSY-${snapshot.reproducibilityDigest}`,
    shareSafeHeadline: `${coverTitle.editorialTitle} · ${execTopDomain ? `${execTopDomain.label} ${execTopDomain.score}/100` : "IPIP-NEO-120"}`,
  };

  const highCount = facetAnalyses.filter((f) => f.band === "high").length;
  const execBalancedCount = facetAnalyses.filter((f) => f.band === "balanced").length;
  const lowCount = facetAnalyses.filter((f) => f.band === "low").length;

  const dominantSignal =
    execTopDomain !== null
      ? visuals.dominantDomainId === "BALANCED"
        ? es
          ? `Perfil equilibrado (${execLowDomain?.score ?? execTopDomain.score}–${execTopDomain.score}/100)`
          : `Mid-band equilibrium (${execLowDomain?.score ?? execTopDomain.score}–${execTopDomain.score}/100)`
        : `${execTopDomain.label} (${execTopDomain.score}/100)`
      : es
        ? "Datos insuficientes"
        : "Insufficient data";

  const primaryTension =
    mostDivergent && mostDivergent.highestFacet && mostDivergent.lowestFacet && (mostDivergent.spread ?? 0) >= 20
      ? es
        ? `${mostDivergent.label}: ${dict[mostDivergent.highestFacet.facetCode]?.label ?? mostDivergent.highestFacet.facetLabel} (${mostDivergent.highestFacet.score}/100) vs. ${dict[mostDivergent.lowestFacet.facetCode]?.label ?? mostDivergent.lowestFacet.facetLabel} (${mostDivergent.lowestFacet.score}/100)`
        : `${mostDivergent.label}: ${dict[mostDivergent.highestFacet.facetCode]?.label ?? mostDivergent.highestFacet.facetLabel} (${mostDivergent.highestFacet.score}/100) vs. ${dict[mostDivergent.lowestFacet.facetCode]?.label ?? mostDivergent.lowestFacet.facetLabel} (${mostDivergent.lowestFacet.score}/100)`
      : execTopDomain && execLowDomain
        ? `${execTopDomain.label} (${execTopDomain.score}/100) vs. ${execLowDomain.label} (${execLowDomain.score}/100)`
        : es
          ? "Datos insuficientes"
          : "Insufficient data";

  const executiveSnapshot: Neo120ExecutiveSnapshot = {
    sixtySecondSummary: executiveSummary,
    dominantSignal,
    primaryTension,
    balancedCount: execBalancedCount,
    highCount,
    lowCount,
  };

  // Layer 04 — Nettle Trade-Off Hidden Costs (3 most salient domains, or 3 balanced calibration cards)
  const saliencyOrder: BigFiveDomainId[] = (() => {
    const valid = domainAnalyses
      .filter((d): d is Neo120DomainAnalysis & { score: number } => d.score !== null)
      .map((d) => ({
        id: d.domainId as BigFiveDomainId,
        salience: Math.abs(d.score - 50) + (d.spread ?? 0) * 0.35,
      }))
      .sort((a, b) => b.salience - a.salience)
      .map((x) => x.id);
    if (valid.length >= 3) return valid.slice(0, 3);
    return ["CONSCIENTIOUSNESS", "OPENNESS", "EXTRAVERSION"];
  })();

  const hiddenCosts: Neo120HiddenCostItem[] = saliencyOrder.map((domainId) => {
    const d = domainAnalyses.find((x) => x.domainId === domainId);
    const pair = visuals.hiddenCostVisuals[domainId];
    const band = neo120BandOf(d?.score ?? null);
    const copyBand = band === "insufficient_information" ? "balanced" : band;
    const copy = DOMAIN_HIDDEN_COSTS[locale][domainId][copyBand];
    const domainLabel = domainLabels[domainId] ?? domainId;

    if (band === "insufficient_information" || !d || d.score === null) {
      return {
        domainId,
        domainLabel,
        score: null,
        band: "insufficient_information",
        headline: es ? `${domainLabel}: Información Insuficiente` : `${domainLabel}: Insufficient Information`,
        strengthState: strings.unavailableStrength,
        overextendedState: strings.unavailableBlindSpot,
        whatToWatchFor: es
          ? "Completa los ítems pendientes de este dominio antes de explorar intercambios bajo presión."
          : "Complete the remaining items in this domain before exploring stretch trade-offs.",
        strengthAsset: pair.strengthAsset,
        overextendedAsset: pair.overextendedAsset,
        strengthAlt: es ? pair.strengthAltEs : pair.strengthAltEn,
        overextendedAlt: es ? pair.overextendedAltEs : pair.overextendedAltEn,
        materialLabel: es ? pair.materialEs : pair.materialEn,
        overextendedOrigin: pair.overextendedOrigin,
        evidence: [makeEvidence(domainId, null, `hidden_cost_${domainId.toLowerCase()}_insufficient`, locale, undefined, "insufficient_information")],
      };
    }

    return {
      domainId,
      domainLabel,
      score: d.score,
      band,
      headline: copy.headline,
      strengthState: copy.strengthState,
      overextendedState: copy.overextendedState,
      whatToWatchFor: copy.whatToWatchFor,
      strengthAsset: pair.strengthAsset,
      overextendedAsset: pair.overextendedAsset,
      strengthAlt: es ? pair.strengthAltEs : pair.strengthAltEn,
      overextendedAlt: es ? pair.overextendedAltEs : pair.overextendedAltEn,
      materialLabel: es ? pair.materialEs : pair.materialEn,
      overextendedOrigin: pair.overextendedOrigin,
      evidence: [makeEvidence(domainId, d.score, `hidden_cost_${domainId.toLowerCase()}_${band}`, locale)],
    };
  });

  // Chapter 05 — Finn Collaborative Feedback Scaffold (Level 1 -> Level 2)
  const finnReflections: Neo120FinnReflections = {
    level1Anchors:
      highestFacets.length > 0
        ? highestFacets.slice(0, 3).map((f) =>
            es
              ? `${f.facetCode} ${f.facetLabel} (${f.score}/100): ${f.strength}`
              : `${f.facetCode} ${f.facetLabel} (${f.score}/100): ${f.strength}`
          )
        : [strings.unavailableStrength],
    level2Hypotheses: hiddenCosts.map((hc) => hc.whatToWatchFor),
  };

  // Chapter 06 — Under Pressure (derived strictly from measured N, C, E, A facets)
  const nDom = domainAnalyses.find((d) => d.domainId === "NEUROTICISM");
  const cDom = domainAnalyses.find((d) => d.domainId === "CONSCIENTIOUSNESS");
  const n6 = g("N6");
  const pressureEvidence: EvidenceReference[] = [];
  if (nDom?.score !== null && nDom?.score !== undefined) pressureEvidence.push(nDom.evidence);
  if (cDom?.score !== null && cDom?.score !== undefined) pressureEvidence.push(cDom.evidence);
  if (n6 !== null) pressureEvidence.push(makeEvidence("NEUROTICISM", n6, "pressure_n6", locale, "N6"));

  const pressureProfile: Neo120PressureProfile = (() => {
    const nScore = nDom?.score ?? null;
    const cScore = cDom?.score ?? null;
    if (nScore === null || cScore === null) {
      return {
        summary: strings.insufficientExecutive,
        adaptiveResponse: strings.unavailableStrength,
        stretchSignals: strings.unavailableBlindSpot,
        recoveryCue: es
          ? "Completa Neuroticismo y Responsabilidad para habilitar pautas específicas de recuperación."
          : "Complete Neuroticism and Conscientiousness to unlock tailored recovery cues.",
        evidence: pressureEvidence,
        plate: visuals.chapterPlates.pressure,
      };
    }
    const nBand = neo120BandOf(nScore);
    const cBand = neo120BandOf(cScore);
    const summary = es
      ? `Con Neuroticismo en ${nScore}/100 y Responsabilidad en ${cScore}/100, tu perfil responde al esfuerzo sostenido combinando ${nBand === "high" ? "alta vigilancia preventiva" : nBand === "low" ? "temple estable" : "sensibilidad equilibrada"} con ${cBand === "high" ? "estructura exigente" : cBand === "low" ? "improvisación flexible" : "orden adaptable"}.`
      : `With Neuroticism at ${nScore}/100 and Conscientiousness at ${cScore}/100, sustained load blends ${nBand === "high" ? "early risk vigilance" : nBand === "low" ? "calm composure" : "balanced sensitivity"} with ${cBand === "high" ? "high-standard structure" : cBand === "low" ? "adaptive improvisation" : "flexible pacing"}.`;
    const adaptiveResponse =
      cBand === "high"
        ? es
          ? "Sueles sostener entregas fiables ordenando variables críticas antes de actuar."
          : "You steady demanding weeks by organizing critical dependencies before moving."
        : es
          ? "Mantienes margen ágil para recortar pasos innecesarios y priorizar lo inmediato."
          : "You stay nimble under changing timelines, cutting non-essential steps to keep momentum.";
    const stretchSignals =
      nBand === "high"
        ? es
          ? "Revisión repetida de escenarios poco probables y dificultad para desconectar tras cerrar pendientes."
          : "Repeated checking of low-probability risks and difficulty switching off after wrapping deliverables."
        : nBand === "low"
          ? es
            ? "Sostener calma aparente demasiado tiempo sin notar fatiga acumulada o fricción del equipo."
            : "Holding outward composure past quiet fatigue signals or unvoiced team strain."
          : es
            ? "Oscilar entre ritmo calmado y picos puntuales de tensión cuando coinciden varios plazos."
            : "Swinging between steady pace and quiet crunch spikes when deadlines stack unexpectedly.";
    const recoveryCue =
      nBand === "high"
        ? es
          ? "Cierra cada bloque exigente anotando qué riesgo es reversible hoy y qué queda aparcado hasta mañana."
          : "Close demanding blocks by logging which open worry is reversible today and parking it until morning."
        : es
          ? "Reserva una breve pausa semanal de cinco minutos para revisar qué drenó energía en silencio."
          : "Hold one five-minute weekly pause to notice which repeating load quietly drained focus.";
    return {
      summary,
      adaptiveResponse,
      stretchSignals,
      recoveryCue,
      evidence: pressureEvidence,
      plate: visuals.chapterPlates.pressure,
    };
  })();

  // Chapters 07 & 08 — Honest Modular Previews (ZERO fabricated Attachment or Values scores)
  const aDom = domainAnalyses.find((d) => d.domainId === "AGREEABLENESS");
  const eDom = domainAnalyses.find((d) => d.domainId === "EXTRAVERSION");
  const oDom = domainAnalyses.find((d) => d.domainId === "OPENNESS");

  const relEvidence: EvidenceReference[] = [];
  if (aDom?.score !== null && aDom?.score !== undefined) relEvidence.push(aDom.evidence);
  if (eDom?.score !== null && eDom?.score !== undefined) relEvidence.push(eDom.evidence);

  const motEvidence: EvidenceReference[] = [];
  if (oDom?.score !== null && oDom?.score !== undefined) motEvidence.push(oDom.evidence);
  if (cDom?.score !== null && cDom?.score !== undefined) motEvidence.push(cDom.evidence);

  const modularChapters: Neo120ModularChapters = {
    relationships: {
      directlyAssessedSummary:
        aDom?.score !== null && aDom?.score !== undefined && eDom?.score !== null && eDom?.score !== undefined
          ? es
            ? `En este informe IPIP-NEO-120, tu estilo interpersonal se apoya directamente en Amabilidad (${aDom.score}/100) y Extraversión (${eDom.score}/100): cómo equilibras cercanía, franqueza y ritmo grupal.`
            : `Inside this IPIP-NEO-120 dossier, your interpersonal posture draws directly on Agreeableness (${aDom.score}/100) and Extraversion (${eDom.score}/100)—how you balance rapport, candor, and group pace.`
          : strings.insufficientExecutive,
      evidence: relEvidence,
      moduleDisclosure: es
        ? "Los patrones de apego adulto (ej. ECR-R / AAS) requieren un módulo relacional dedicado; aquí no se estiman ni fabrican puntuaciones de apego."
        : "Adult attachment patterns (e.g., ECR-R / AAS) require a dedicated relationship module; no attachment scores are inferred or fabricated here.",
      plate: visuals.chapterPlates.relationships,
    },
    motivations: {
      directlyAssessedSummary:
        oDom?.score !== null && oDom?.score !== undefined && cDom?.score !== null && cDom?.score !== undefined
          ? es
            ? `Tu inclinación motivacional observable en el IPIP-NEO-120 surge de Apertura (${oDom.score}/100) frente a Responsabilidad (${cDom.score}/100): el balance entre exploración novedosa y cierre estructurado.`
            : `Your observable orientation in IPIP-NEO-120 reflects Openness (${oDom.score}/100) alongside Conscientiousness (${cDom.score}/100)—the interplay between novelty exploration and structured completion.`
          : strings.insufficientExecutive,
      evidence: motEvidence,
      moduleDisclosure: es
        ? "Los valores básicos personales (ej. marco de Schwartz) pertenecen a un módulo independiente; no se calculan valores heurísticos dentro de este dossier."
        : "Personal basic values (e.g., Schwartz framework) belong in a dedicated values module; no heuristic values scores are fabricated inside this dossier.",
      plate: visuals.chapterPlates.development,
    },
  };

  return {
    instrumentId: IPIP_NEO_120_METADATA.instrumentId,
    reportVersion: NEO120_REPORT_VERSION,
    locale,
    overallStatus: snapshot.overallStatus,
    scaleDisclaimer: strings.scaleDisclaimer,
    thresholdDisclosure:
      locale === "es"
        ? NEO120_THRESHOLD_CONVENTIONS.disclosureEs
        : NEO120_THRESHOLD_CONVENTIONS.disclosureEn,
    localizationStatus: NEO120_LOCALIZATION_STATUS,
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
    visuals,
    commissionedCover,
    executiveSnapshot,
    hiddenCosts,
    finnReflections,
    pressureProfile,
    modularChapters,
    chapters: CHAPTER_DEFS[locale],
  };
}

export type SyntheticPersonaId =
  | "warm-connector"
  | "assertive-driver"
  | "analytical-sentinel"
  | "balanced-generalist"
  | "divergent-visionary"
  | "quiet-commander"
  | "vigilant-perfectionist";

export interface SyntheticNeo120Persona {
  id: SyntheticPersonaId;
  isSyntheticEditorialExample: true;
  label: string;
  labelEs: string;
  tagline: string;
  taglineEs: string;
  description: string;
  descriptionEs: string;
  facetTargets: Record<string, number>; // 1..5 keyed target (auto-inverted for '-' items)
}

/**
 * Seven synthetic editorial IPIP-NEO-120 examples — explicitly NOT validated
 * personality categories or population norms.
 * Note: `warm-connector` & `assertive-driver` BOTH average Extraversion = 79/100!
 */
export const SYNTHETIC_NEO120_PERSONAS: SyntheticNeo120Persona[] = [
  {
    id: "warm-connector",
    isSyntheticEditorialExample: true,
    label: "1. Warm Connector",
    labelEs: "1. Conector Cálido",
    tagline: "High Extraversion (79/100) driven by Friendliness & Gregariousness",
    taglineEs: "Extraversión alta (79/100) impulsada por Cordialidad y Gregarismo",
    description:
      "Sociable, enthusiastic, and harmony-leaning. Generates energy through rapport, warmth, and group inclusion.",
    descriptionEs:
      "Sociable, entusiasta y orientado a la armonía. Genera energía mediante cercanía, calidez e inclusión grupal.",
    facetTargets: {
      N1: 2, N2: 2, N3: 2, N4: 2, N5: 3, N6: 2,
      E1: 5, E2: 5, E3: 3, E4: 4, E5: 3, E6: 5, // mean 4.17 -> 79/100
      O1: 4, O2: 4, O3: 4, O4: 4, O5: 3, O6: 4,
      A1: 5, A2: 4, A3: 5, A4: 5, A5: 4, A6: 5,
      C1: 4, C2: 3, C3: 4, C4: 3, C5: 3, C6: 3,
    },
  },
  {
    id: "assertive-driver",
    isSyntheticEditorialExample: true,
    label: "2. Assertive Driver",
    labelEs: "2. Impulsor Asertivo",
    tagline: "Identical Extraversion (79/100) driven by Assertiveness & Activity Level",
    taglineEs: "Idéntica Extraversión (79/100) impulsada por Asertividad y Actividad",
    description:
      "Outcome-focused, fast-paced, and candid. Identical broad Extraversion domain average, contrasting interpersonal texture.",
    descriptionEs:
      "Orientado a resultados, ritmo ágil y trato franco. Igual promedio amplio de Extraversión con textura opuesta.",
    facetTargets: {
      N1: 2, N2: 3, N3: 1, N4: 1, N5: 3, N6: 1,
      E1: 3, E2: 3, E3: 5, E4: 5, E5: 4, E6: 5, // mean 4.17 -> EXACT SAME 79/100
      O1: 3, O2: 2, O3: 2, O4: 4, O5: 4, O6: 3,
      A1: 2, A2: 3, A3: 2, A4: 2, A5: 2, A6: 2,
      C1: 5, C2: 4, C3: 4, C4: 5, C5: 5, C6: 3,
    },
  },
  {
    id: "analytical-sentinel",
    isSyntheticEditorialExample: true,
    label: "3. Analytical Sentinel",
    labelEs: "3. Centinela Analítico",
    tagline: "Low Extraversion (25/100) with peak Intellect, Cautiousness & Vigilance",
    taglineEs: "Extraversión baja (25/100) con alto Intelecto, Cautela y Vigilancia",
    description:
      "Reflective, independent, and deeply systematic. Prefers focused solo depth with careful risk verification.",
    descriptionEs:
      "Reflexivo, independiente y metódico. Prefiere trabajo profundo en solitario con cuidadosa verificación de riesgos.",
    facetTargets: {
      N1: 4, N2: 2, N3: 3, N4: 4, N5: 2, N6: 3,
      E1: 2, E2: 1, E3: 2, E4: 2, E5: 2, E6: 3, // mean 2.00 -> 25/100
      O1: 4, O2: 4, O3: 3, O4: 2, O5: 5, O6: 4,
      A1: 3, A2: 5, A3: 3, A4: 4, A5: 4, A6: 3,
      C1: 4, C2: 5, C3: 5, C4: 4, C5: 4, C6: 5,
    },
  },
  {
    id: "balanced-generalist",
    isSyntheticEditorialExample: true,
    label: "4. Balanced Generalist",
    labelEs: "4. Generalista Equilibrado",
    tagline: "Mid-band 36–64/100 profile showcasing balanced strengths & blind spots",
    taglineEs: "Perfil central 36–64/100 con fortalezas y puntos ciegos equilibrados",
    description:
      "Synthetic baseline with every facet anchored near the balanced band — demonstrating distinct mid-range nuance rather than extreme claims.",
    descriptionEs:
      "Referencia sintética con todas las facetas cerca de la franja equilibrada, mostrando matices centrales propios.",
    facetTargets: {
      N1: 3, N2: 3, N3: 3, N4: 3, N5: 3, N6: 3,
      E1: 3, E2: 3, E3: 3, E4: 3, E5: 3, E6: 3,
      O1: 3, O2: 3, O3: 3, O4: 3, O5: 3, O6: 3,
      A1: 3, A2: 3, A3: 3, A4: 3, A5: 3, A6: 3,
      C1: 3, C2: 3, C3: 3, C4: 3, C5: 3, C6: 3,
    },
  },
  {
    id: "divergent-visionary",
    isSyntheticEditorialExample: true,
    label: "5. High Openness / Low Conscientiousness",
    labelEs: "5. Alta Apertura / Baja Responsabilidad",
    tagline: "Expansive Imagination & Intellect paired with flexible structure",
    taglineEs: "Imaginación e Intelecto expansivos junto con estructura flexible",
    description:
      "Generates original directions easily and embraces experimentation, while systems and administrative closure demand deliberate scaffolding.",
    descriptionEs:
      "Genera enfoques originales con facilidad y disfruta experimentar, mientras el cierre administrativo pide soporte deliberado.",
    facetTargets: {
      N1: 3, N2: 2, N3: 3, N4: 2, N5: 4, N6: 3,
      E1: 4, E2: 4, E3: 3, E4: 4, E5: 5, E6: 4,
      O1: 5, O2: 5, O3: 4, O4: 5, O5: 5, O6: 5,
      A1: 4, A2: 3, A3: 4, A4: 3, A5: 3, A6: 4,
      C1: 3, C2: 1, C3: 2, C4: 3, C5: 1, C6: 2,
    },
  },
  {
    id: "quiet-commander",
    isSyntheticEditorialExample: true,
    label: "6. Low Extraversion / High Assertiveness",
    labelEs: "6. Baja Extraversión / Alta Asertividad",
    tagline: "Reserved affiliation paired with decisive ownership",
    taglineEs: "Afiliación reservada combinada con dirección decidida",
    description:
      "Prefers solitude and minimal small talk yet steps up decisively when ownership or strategic direction is unclear.",
    descriptionEs:
      "Prefiere foco en solitario y poca charla informal, pero asume mando decidido cuando falta rumbo claro.",
    facetTargets: {
      N1: 2, N2: 3, N3: 2, N4: 1, N5: 2, N6: 1,
      E1: 1, E2: 1, E3: 5, E4: 3, E5: 2, E6: 2, // E = 33/100 despite E3 = 100/100!
      O1: 3, O2: 2, O3: 2, O4: 3, O5: 5, O6: 3,
      A1: 2, A2: 4, A3: 2, A4: 2, A5: 3, A6: 2,
      C1: 5, C2: 4, C3: 4, C4: 5, C5: 5, C6: 4,
    },
  },
  {
    id: "vigilant-perfectionist",
    isSyntheticEditorialExample: true,
    label: "7. High Conscientiousness / High Sensitivity",
    labelEs: "7. Alta Responsabilidad / Alta Sensibilidad Emocional",
    tagline: "Disciplined high-standards execution paired with intense risk scanning",
    taglineEs: "Ejecución disciplinada junto con escaneo intenso de riesgos",
    description:
      "Delivers thoroughly prepared, high-dependability work while carrying heightened internal vigilance against mistakes or scrutiny.",
    descriptionEs:
      "Entrega trabajo riguroso y confiable sosteniendo una alerta interna elevada frente a errores o escrutinio.",
    facetTargets: {
      N1: 5, N2: 3, N3: 4, N4: 5, N5: 2, N6: 4,
      E1: 3, E2: 2, E3: 3, E4: 3, E5: 1, E6: 2,
      O1: 3, O2: 4, O3: 4, O4: 2, O5: 4, O6: 3,
      A1: 3, A2: 5, A3: 4, A4: 4, A5: 5, A6: 4,
      C1: 4, C2: 5, C3: 5, C4: 5, C5: 5, C6: 5,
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
  personaId: SyntheticPersonaId,
  locale: Neo120Locale = "en"
): { persona: SyntheticNeo120Persona; snapshot: IpipNeo120FacetSnapshot; report: Neo120Report } {
  const persona =
    SYNTHETIC_NEO120_PERSONAS.find((p) => p.id === personaId) ||
    SYNTHETIC_NEO120_PERSONAS[0];
  const snapshot = scoreIpipNeo120Facets(buildPersonaNeo120Responses(persona));
  const report = buildIpipNeo120Report(snapshot, locale);
  return { persona, snapshot, report };
}
