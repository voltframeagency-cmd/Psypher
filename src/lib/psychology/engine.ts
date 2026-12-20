import bricksEN from "../data/bricks.json";
import bricksES from "../data/locales/es/bricks.json";
import rolesData from "../data/roles.json";
import { HybridReport } from "./scoring";
import { generateTraitInteractions } from "./interactions";

/**
 * PSYPHER ANALYTICAL ENGINE: DETERMINISTIC REPORT SYNTHESIS
 *
 * Purely deterministic synthesis layer that transforms psychometric scores into
 * evidence-traceable narrative sections. Identical submissions always produce
 * identical outputs (no Math.random() calls).
 *
 * Avoids unsupported clinical, diagnostic, or deterministic claims.
 */

export interface ReportSection {
  title: string;
  subtitle: string;
  content: string;
  confidence: number;
}

interface TraitBrickBucket {
  high?: string[];
  neutral?: string[];
  low?: string[];
}

interface BricksDictionary {
  bfi?: Record<string, TraitBrickBucket>;
  shadow?: Record<string, string[]>;
  attachment?: Record<string, string[]>;
  [category: string]: Record<string, TraitBrickBucket | string[]> | undefined;
}

interface RoleEntry {
  title: string;
  desc: string;
}

type RolesDictionary = Record<"en" | "es", Record<string, RoleEntry>>;

const TRAIT_DISPLAY: Record<string, { en: string; es: string }> = {
  OPEN_MINDEDNESS: { en: "Openness", es: "Apertura" },
  CONSCIENTIOUSNESS: { en: "Conscientiousness", es: "Responsabilidad" },
  EXTRAVERSION: { en: "Extraversion", es: "Extraversión" },
  AGREEABLENESS: { en: "Agreeableness", es: "Amabilidad" },
  NEGATIVE_EMOTIONALITY: { en: "Emotional Sensitivity", es: "Sensibilidad Emocional" },
};

/**
 * Pure deterministic string hash (FNV-1a 32-bit) mapped to [0, length).
 */
function deterministicIndex(seed: string, length: number): number {
  if (length <= 1) return 0;
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return Math.abs(hash) % length;
}

function normalizeTraitPct(score: number): number {
  if (!Number.isFinite(score)) return 50;
  // Support both 1–5 raw scale and 0–100 normalized scale
  if (score > 5) return Math.max(0, Math.min(100, Math.round(score)));
  return Math.max(0, Math.min(100, Math.round(((score - 1) / 4) * 100)));
}

function normalizeTraitRaw(score: number): number {
  if (!Number.isFinite(score)) return 3;
  if (score > 5) return 1 + (Math.max(0, Math.min(100, score)) / 100) * 4;
  return Math.max(1, Math.min(5, score));
}

function canonicalBfiMap(bfi: Record<string, number>): Record<string, number> {
  return {
    OPEN_MINDEDNESS: bfi.OPEN_MINDEDNESS ?? bfi.Openness ?? 3,
    CONSCIENTIOUSNESS: bfi.CONSCIENTIOUSNESS ?? bfi.Conscientiousness ?? 3,
    EXTRAVERSION: bfi.EXTRAVERSION ?? bfi.Extraversion ?? 3,
    AGREEABLENESS: bfi.AGREEABLENESS ?? bfi.Agreeableness ?? 3,
    NEGATIVE_EMOTIONALITY:
      bfi.NEGATIVE_EMOTIONALITY ?? bfi.Neuroticism ?? 3,
  };
}

function canonicalDtMap(dt: Record<string, number>): Record<string, number> {
  return {
    MACHIAVELLIANISM: dt.MACHIAVELLIANISM ?? dt.Machiavellianism ?? 2.5,
    NARCISSISM: dt.NARCISSISM ?? dt.Narcissism ?? 2.5,
    PSYCHOPATHY: dt.PSYCHOPATHY ?? dt.Psychopathy ?? 2.5,
  };
}

export class ReportEngine {
  static getActiveBricks(locale?: string): BricksDictionary {
    return (locale === "es" ? bricksES : bricksEN) as unknown as BricksDictionary;
  }

  /**
   * Deterministically selects a narrative brick based on trait score and profile seed.
   */
  static getBrick(
    category: string,
    trait: string,
    score: number,
    locale?: string,
    seedContext: string = ""
  ): string {
    const bricks = this.getActiveBricks(locale);
    const cat = bricks[category];
    const bucket = cat?.[trait] as TraitBrickBucket | undefined;
    if (!bucket || Array.isArray(bucket)) {
      console.warn(`[ReportEngine] Missing brick for ${category}.${trait}`);
      return "";
    }

    const rawScore = normalizeTraitRaw(score);
    const range: "high" | "neutral" | "low" =
      rawScore >= 3.7 ? "high" : rawScore <= 2.3 ? "low" : "neutral";
    const options =
      bucket[range] || bucket.neutral || bucket.high || bucket.low || [];

    if (options.length === 0) return "";

    const idx = deterministicIndex(
      `${category}:${trait}:${range}:${rawScore.toFixed(2)}:${seedContext}`,
      options.length
    );
    return options[idx];
  }

  /**
   * Deterministically assembles the Behavioral Shadow Indicators narrative.
   */
  static getShadowBrick(
    darkTriad: Record<string, number>,
    locale?: string
  ): string {
    const bricks = this.getActiveBricks(locale);
    const normalized = canonicalDtMap(darkTriad);
    const sorted = Object.entries(normalized).sort((a, b) => b[1] - a[1]);
    const highest = sorted[0];
    const traitName = highest[0].toLowerCase();

    const avgPct =
      Object.values(normalized).reduce((sum, v) => sum + normalizeTraitPct(v), 0) /
      3;
    const bandLabel =
      avgPct > 66
        ? "High_Strategic_Saliency"
        : avgPct > 33
        ? "Balanced_Strategic_Risk"
        : "Minimal_Latency";

    const options = bricks.shadow?.["The Uncomfortable Truth"] || [];
    if (options.length === 0) {
      return `Primary shadow tendency: ${traitName} (${bandLabel}).`;
    }

    const seed = `${bandLabel}:${sorted.map(([k, v]) => `${k}=${normalizeTraitPct(v)}`).join("|")}`;
    const idx = deterministicIndex(seed, options.length);
    return options[idx].replace(/{trait}/g, traitName);
  }

  /**
   * Evidence-traceable synthesis answering the 6 core interpretive questions:
   * (1) what was indicated, (2) supporting scores, (3) advantage, (4) limitation,
   * (5) practical experiment, (6) reference-based uncertainty boundary.
   */
  static buildEvidenceSynthesis(report: HybridReport, locale?: string): string {
    const isEs = locale === "es";
    const bfi = canonicalBfiMap(report.selfReport.bfi);
    const ranked = Object.entries(bfi)
      .map(([k, v]) => ({ key: k, pct: normalizeTraitPct(v) }))
      .sort((a, b) => b.pct - a.pct);

    const strongest = ranked[0];
    const lowest = ranked[ranked.length - 1];
    const strongLabel = TRAIT_DISPLAY[strongest.key][isEs ? "es" : "en"];
    const lowLabel = TRAIT_DISPLAY[lowest.key][isEs ? "es" : "en"];
    const style = report.selfReport.attachment.Style || "Secure";
    const completion = report.completionMetrics?.completionRate ?? 100;

    if (isEs) {
      return [
        `Indicador Principal: Su perfil destaca ${strongLabel} (${strongest.pct}/100) como tendencia más marcada y ${lowLabel} (${lowest.pct}/100) como polo más contenido, junto a un patrón de apego ${style}.`,
        `Evidencia de Respaldo: Estimado a partir de sus respuestas BFI-2-S y AAS-12 (cobertura de ítems: ${completion}%).`,
        `Ventaja Cotidiana: Apoyarse en ${strongLabel} suele facilitar la claridad y la tracción en decisiones coherentes con ese estilo.`,
        `Contexto Limitante: Cuando la situación exige el extremo opuesto (${lowLabel}), su respuesta habitual puede introducir fricción o exceso de compensación.`,
        `Experimento Práctico: En los próximos siete días, elija una conversación de bajo riesgo y actúe deliberadamente un punto más cerca de su polo menos frecuente (${lowLabel}).`,
        `Límite de Incertidumbre: Estos rangos reflejan estimaciones de referencia externa y no constituyen una evaluación clínica ni diagnóstica.`,
      ].join("\n\n");
    }

    return [
      `Primary Signal: Your responses indicate ${strongLabel} (${strongest.pct}/100) as your most pronounced trait pole and ${lowLabel} (${lowest.pct}/100) as your most restrained pole, paired with a ${style} attachment pattern.`,
      `Supporting Evidence: Derived directly from your BFI-2-S and AAS-12 submissions (item completion: ${completion}%).`,
      `Everyday Advantage: Leaning into ${strongLabel} tends to create momentum in environments that reward that natural default.`,
      `Limiting Context: In settings that demand the opposite pole (${lowLabel}), your baseline habit can introduce avoidable friction or over-correction.`,
      `Practical Experiment: Over the next seven days, pick one low-stakes interaction and deliberately practice one behavior slightly closer to your lower-scoring pole (${lowLabel}).`,
      `Uncertainty Boundary: Scores reflect self-reported patterns interpreted against published external instrument properties — not clinical or diagnostic norms.`,
    ].join("\n\n");
  }

  /**
   * Primary Entrance: Assembles the full deterministic Hybrid Report sections.
   */
  static async assembleHybridReport(
    report: HybridReport,
    locale?: string
  ): Promise<Record<string, string>> {
    const bricks = this.getActiveBricks(locale);
    const bfi = canonicalBfiMap(report.selfReport.bfi);
    const dt = canonicalDtMap(report.selfReport.darkTriad);
    const style = String(report.selfReport.attachment.Style || "Secure");
    const seedContext = Object.values(bfi)
      .map((v) => normalizeTraitPct(v))
      .join("-");

    const rawType = typeof report.selfReport.cognitiveWiring === "string"
      ? report.selfReport.cognitiveWiring.trim().toUpperCase()
      : "";
    const hasValidType = rawType.length === 4;
    const type = hasValidType ? rawType : "";
    const isIntrovert = type.startsWith("I");
    const isIntuitive = type.substring(1, 2) === "N";
    const isThinking = type.substring(2, 3) === "T";

    const introtext = isIntrovert
      ? locale === "es"
        ? "Foco Interno: Su energía se conserva y refina a través de la deliberación interna. Prefiere procesar ideas antes de compartirlas en grupo."
        : "Internal Focus: Your energy is conserved and refined through internal deliberation. You tend to test ideas internally before sharing them in groups."
      : locale === "es"
      ? "Foco Externo: Su energía actúa como un catalizador social. Procesa la información mediante la interacción en tiempo real y el intercambio verbal."
      : "External Focus: Your energy acts as a social catalyst. You process information through real-time interaction and verbal exchange.";

    const perceptiontext = isIntuitive
      ? locale === "es"
        ? "Percepción Abstracta: Se enfoca en las conexiones latentes, las implicaciones a largo plazo y las macroestructuras que definen las tendencias del entorno."
        : "Abstract Perception: You focus on latent patterns, long-term implications, and broader systems rather than isolated details."
      : locale === "es"
      ? "Percepción Concreta: Su atención se centra en la realidad empírica observable, los datos históricos y la ejecución inmediata paso a paso."
      : "Concrete Perception: Your attention centers on observable details, practical evidence, and immediate step-by-step execution.";

    const decisiontext = isThinking
      ? locale === "es"
        ? "Juicio Analítico: Prioriza la consistencia lógica y la utilidad práctica al tomar decisiones difíciles."
        : "Analytical Judgment: You tend to prioritize logical consistency and measurable trade-offs when making tough decisions."
      : locale === "es"
      ? "Juicio de Cohesión: La armonía grupal y los valores compartidos guían sus decisiones."
      : "Cohesion Judgment: Group harmony and shared values carry substantial weight in how you evaluate trade-offs.";

    const cognitiveWiringText = [
      locale === "es"
        ? `**Mapa de Preferencia Cognitiva (Derivado de BFI): ${type}**`
        : `**Cognitive Preference Mapping (BFI-Derived): ${type}**`,
      introtext,
      perceptiontext,
      decisiontext,
    ].join("\n\n");

    const achieves = normalizeTraitRaw(bfi.CONSCIENTIOUSNESS) > 3.5;
    const power =
      normalizeTraitRaw(dt.MACHIAVELLIANISM) > 3.5 ||
      normalizeTraitRaw(dt.NARCISSISM) > 3.5;

    const driverHeader =
      locale === "es"
        ? "**Matriz de Motivación y Valores (Estimación Derivada)**"
        : "**Value & Motivation Matrix (Derived Estimate)**";
    const achievetext = achieves
      ? locale === "es"
        ? "Logro y Competencia: Su motor interno se alimenta de superar estándares personales y dominar tareas complejas."
        : "Achievement & Competency: Your profile leans toward clear personal standards, follow-through, and mastering complex tasks."
      : locale === "es"
      ? "Orientación al Flujo: Valora la adaptabilidad y la flexibilidad por encima de las rutinas rígidas."
      : "Flow Orientation: You tend to value adaptability and openness over rigid schedules or formal milestones.";

    const powertext = power
      ? locale === "es"
        ? "Influencia y Estatus: La influencia estratégica y el control de prioridades guían parte de su posicionamiento."
        : "Influence & Status: Clear decision authority and personal agency tend to motivate your positioning."
      : locale === "es"
      ? "Colaboración Descentralizada: Prefiere dinámicas de influencia distribuida y cooperación transparente."
      : "Decentralized Collaboration: You prefer distributed influence and transparent collaboration over hierarchical control.";

    const coreDriversText = [driverHeader, achievetext, powertext].join("\n\n");

    const validity = report.modifyingIndices || {
      disclosure: 50,
      desirability: 50,
      debasement: 50,
      isInvalid: false,
    };

    const auditHeader =
      locale === "es"
        ? "**Auditoría de Consistencia de Respuesta**"
        : "**Response Consistency Audit**";
    const statusText = validity.isInvalid
      ? locale === "es"
        ? "ALERTA DE SESGO: Se detectó un patrón de autopresentación defensiva (alta deseabilidad o baja revelación). Interprete los resultados con cautela."
        : "PATTERN NOTICE: A strong self-presentation bias signal was detected (high desirability or low disclosure). Interpret scores cautiously."
      : locale === "es"
      ? "REVISIÓN SUPERADA: El análisis estadístico de referencia indica un patrón de respuesta consistente."
      : "VALIDATION PASS: Reference-based consistency checks show a coherent response profile without extreme desirability distortion.";

    const disclosureText =
      locale === "es"
        ? `Revelación (${validity.disclosure}%): Proporción de respuestas no neutrales en su envío.`
        : `Disclosure (${validity.disclosure}%): Proportion of non-neutral responses across your submission.`;

    const desirabilityText =
      locale === "es"
        ? `Deseabilidad (${validity.desirability}%): Indicador de autopresentación socialmente favorable.`
        : `Desirability (${validity.desirability}%): Tendency toward socially favorable self-presentation.`;

    const debasementText =
      locale === "es"
        ? `Autocrítica (${validity.debasement}%): Indicador de autoevaluación excesivamente crítica.`
        : `Self-Criticism (${validity.debasement}%): Tendency toward unusually harsh self-evaluation.`;

    const validityAuditText = [
      auditHeader,
      statusText,
      disclosureText,
      desirabilityText,
      debasementText,
    ].join("\n\n");

    const typedRoles = rolesData as unknown as RolesDictionary;
    const activeRoles = typedRoles[locale === "es" ? "es" : "en"] || typedRoles.en;
    const userRole = activeRoles[type] || {
      title: "Strategic Generalist",
      desc: "Vocational preference mapping derived from your Big Five profile.",
    };
    const vocationalText =
      locale === "es"
        ? `**Orientación Vocacional Sugerida: ${userRole.title}**\n\n${userRole.desc}`
        : `**Suggested Vocational Direction: ${userRole.title}**\n\n${userRole.desc}`;

    const attachmentOptions = bricks.attachment?.[style] || [];
    const attachmentContent =
      attachmentOptions[0] ||
      (locale === "es"
        ? `Su patrón relacional principal refleja una tendencia ${style}.`
        : `Your primary relational pattern reflects a ${style} tendency.`);

    const synthesis = this.buildEvidenceSynthesis(report, locale);
    const interactions = generateTraitInteractions(report, locale);
    const interactionSummary = interactions
      .map(
        (i) =>
          `### ${i.title} (${i.evidenceCitation})\n${i.observation}\n- ${
            locale === "es" ? "Ventaja" : "Advantage"
          }: ${i.advantage}\n- ${
            locale === "es" ? "Punto ciego" : "Blind spot"
          }: ${i.blindSpot}\n- ${
            locale === "es" ? "Experimento (7 días)" : "7-day experiment"
          }: ${i.experiment}`
      )
      .join("\n\n");

    return {
      personality_architecture: [
        this.getBrick("bfi", "OPEN_MINDEDNESS", bfi.OPEN_MINDEDNESS, locale, seedContext),
        this.getBrick("bfi", "CONSCIENTIOUSNESS", bfi.CONSCIENTIOUSNESS, locale, seedContext),
        this.getBrick("bfi", "EXTRAVERSION", bfi.EXTRAVERSION, locale, seedContext),
      ]
        .filter(Boolean)
        .join("\n\n"),

      shadow_profile: this.getShadowBrick(dt, locale),
      connection_blueprint: attachmentContent,
      clicinal_edge: synthesis,
      strategic_synthesis: `${synthesis}\n\n${interactionSummary}`,
      trait_interactions: interactionSummary,
      cognitive_wiring: cognitiveWiringText,
      core_drivers: coreDriversText,
      validity_audit: validityAuditText,
      vocational_vectors: vocationalText,
    };
  }

  static generateDeterministicExecutiveSummary(
    report: HybridReport,
    locale?: string
  ): string {
    const isEs = locale === "es";
    const bfi = canonicalBfiMap(report.selfReport.bfi);
    const dt = canonicalDtMap(report.selfReport.darkTriad);
    const rawWiring = typeof report.selfReport.cognitiveWiring === "string"
      ? report.selfReport.cognitiveWiring.trim().toUpperCase()
      : "";
    const wiring = rawWiring.length === 4 ? rawWiring : "Insufficient data";
    const attachmentStyle = String(report.selfReport.attachment.Style || "Secure");
    const machRaw = normalizeTraitRaw(dt.MACHIAVELLIANISM);
    const machPct = normalizeTraitPct(dt.MACHIAVELLIANISM);
    const shadowAvg = Math.round(
      (normalizeTraitPct(dt.MACHIAVELLIANISM) +
        normalizeTraitPct(dt.PSYCHOPATHY) +
        normalizeTraitPct(dt.NARCISSISM)) /
        3
    );

    const openPct = normalizeTraitPct(bfi.OPEN_MINDEDNESS);
    const consPct = normalizeTraitPct(bfi.CONSCIENTIOUSNESS);
    const agreePct = normalizeTraitPct(bfi.AGREEABLENESS);
    const neuroPct = normalizeTraitPct(bfi.NEGATIVE_EMOTIONALITY);
    const stabilityPct = 100 - neuroPct;

    let regulationGuidance = "";
    if (neuroPct >= 65) {
      regulationGuidance = isEs
        ? `Su sensibilidad emocional (${neuroPct}%, estabilidad ${stabilityPct}%) indica una rápida detección de tensiones y riesgos; estructurar pausas breves antes de responder reduce la fricción.`
        : `Your emotional sensitivity (${neuroPct}%, stability ${stabilityPct}%) signals rapid detection of tension and risk; brief written pauses before responding help convert that alertness into calibrated judgment.`;
    } else if (neuroPct <= 35) {
      regulationGuidance = isEs
        ? `Su estabilidad emocional (${stabilityPct}%, sensibilidad ${neuroPct}%) favorece la calma bajo presión, aunque conviene verificar si otros perciben urgencia antes que usted.`
        : `Your emotional stability (${stabilityPct}%, sensitivity ${neuroPct}%) supports composure under pressure, though it helps to check whether colleagues experience urgency earlier than you do.`;
    } else {
      regulationGuidance = isEs
        ? `Su regulación emocional (${stabilityPct}% estabilidad, ${neuroPct}% sensibilidad) equilibra receptividad y serenidad ante cambios moderados.`
        : `Your emotional regulation (${stabilityPct}% stability, ${neuroPct}% sensitivity) balances responsiveness and composure across everyday friction.`;
    }

    const interpersonalStance =
      agreePct >= 65
        ? isEs
          ? `En el trato interpersonal (Amabilidad ${agreePct}%), suele priorizar la cooperación y el cuidado de la relación.`
          : `Interpersonally (Agreeableness ${agreePct}%), you lean toward cooperation and preserving goodwill.`
        : agreePct <= 35
        ? isEs
          ? `En el trato interpersonal (Amabilidad ${agreePct}%), privilegia la franqueza directa y los límites claros sobre la complacencia.`
          : `Interpersonally (Agreeableness ${agreePct}%), you prioritize direct candor and firm standards over smoothing things over.`
        : isEs
        ? `En el trato interpersonal (Amabilidad ${agreePct}%), alterna entre pragmatismo directo y colaboración según lo que exija la situación.`
        : `Interpersonally (Agreeableness ${agreePct}%), you shift pragmatically between directness and collaboration depending on context.`;

    let uncomfortableTruth = "";
    if (shadowAvg > 66) {
      uncomfortableTruth = isEs
        ? `Sus respuestas reflejan un estilo estratégico marcadamente independiente (promedio de indicadores de sombra: ${shadowAvg}/100). Prioriza los resultados sobre el consenso, lo que puede aumentar la eficacia a corto plazo y reducir la confianza si no se equilibra.`
        : `Your responses reflect a strongly independent strategic orientation (shadow indicator mean: ${shadowAvg}/100). You tend to prioritize outcomes over consensus, which sharpens effectiveness in competitive settings but can strain trust when overused.`;
    } else if (shadowAvg < 33) {
      uncomfortableTruth = isEs
        ? `Sus respuestas indican una inclinación marcada hacia la cooperación y la transparencia (promedio de indicadores de sombra: ${shadowAvg}/100). En situaciones de conflicto, esta preferencia puede retrasar decisiones difíciles.`
        : `Your responses reflect strong cooperative and transparent defaults (shadow indicator mean: ${shadowAvg}/100). In high-friction disagreements, that bias toward harmony can occasionally slow firm boundary-setting.`;
    } else {
      uncomfortableTruth = isEs
        ? `Equilibra asertividad estratégica y colaboración (promedio de indicadores de sombra: ${shadowAvg}/100), ajustando su nivel de apertura según la confianza que percibe en cada contexto.`
        : `You balance strategic assertiveness with collaboration (shadow indicator mean: ${shadowAvg}/100), calibrating how guarded or transparent you become depending on situational trust.`;
    }

    const strategicFramework = isEs
      ? `Su configuración cognitiva derivada **${wiring}** (Apertura ${openPct}%, Responsabilidad ${consPct}%) combinada con un patrón de apego **${attachmentStyle}** influye en su estilo de coordinación. ${
          wiring.startsWith("I")
            ? "Tiende a procesar decisiones mediante deliberación interna antes de exponerlas."
            : "Tiende a refinar ideas mediante intercambio activo en tiempo real."
        } ${regulationGuidance} ${interpersonalStance}`
      : `Your BFI-derived cognitive preference **${wiring}** (Openness ${openPct}%, Conscientiousness ${consPct}%) paired with a **${attachmentStyle}** attachment pattern shapes your preferred leadership style. ${
          wiring.startsWith("I")
            ? "You tend to process decisions through quiet internal deliberation before committing publicly."
            : "You tend to refine decisions through active dialogue and real-time alignment."
        } ${regulationGuidance} ${interpersonalStance}`;

    const subIndicesStrategy =
      machRaw > 3.5
        ? isEs
          ? `Su puntuación de maquiavelismo (${machPct}%) refleja un alto pragmatismo estratégico que puede apoyar la negociación en entornos competitivos, aunque puede erosionar la confianza si se utiliza en exceso.`
          : `Your Machiavellianism score (${machPct}%) reflects high strategic pragmatism that can aid negotiation in competitive settings, though it can erode trust if overused.`
        : isEs
        ? `Su perfil moderado de pragmatismo estratégico (${machPct}%) sugiere preferencia por la claridad directa y los acuerdos transparentes.`
        : `Your moderate strategic pragmatism score (${machPct}%) indicates a preference for direct clarity and transparent agreements over indirect maneuvering.`;

    let relationalDynamics = "";
    if (attachmentStyle.includes("Avoidant")) {
      relationalDynamics = isEs
        ? `Con un patrón ${attachmentStyle}, valora la cercanía y al mismo tiempo protege su autonomía cuando las demandas emocionales se intensifican.`
        : `With a ${attachmentStyle} pattern, you value connection while protecting autonomy when emotional expectations intensify.`;
    } else if (attachmentStyle.includes("Anxious")) {
      relationalDynamics = isEs
        ? `Con un patrón ${attachmentStyle}, percibe rápidamente los cambios en la sintonía interpersonal y suele buscar confirmación temprana.`
        : `With an ${attachmentStyle} pattern, you notice shifts in interpersonal tone quickly and tend to seek early reassurance and alignment.`;
    } else {
      relationalDynamics = isEs
        ? "Con una base de apego seguro, tiende a establecer acuerdos claros y límites estables sin retirada defensiva."
        : "With a Secure attachment baseline, you tend to build stable alliances with clear boundaries and lower conflict escalation.";
    }

    const playbook1 = wiring.includes("I")
      ? isEs
        ? "Inicie una conversación directa sobre un desacuerdo pequeño esta semana en lugar de posponerla"
        : "Initiate one direct check-in on a minor disagreement this week rather than deferring it"
      : isEs
      ? "Reserve noventa minutos de planificación individual por escrito antes de su próxima reunión clave"
      : "Block ninety minutes of solo written planning before your next high-stakes alignment meeting";

    const playbook2 = isEs
      ? "Comparta un supuesto incierto con un colaborador de confianza y pida una crítica concreta"
      : "Share one uncertain assumption with a trusted peer and invite a specific counter-argument";

    const playbook3 = attachmentStyle.includes("Avoidant")
      ? isEs
        ? "Delegue un hito relevante acordando de antemano solo un punto de revisión"
        : "Delegate one meaningful milestone with a single pre-agreed check-in instead of continuous oversight"
      : isEs
      ? "Defina expectativas explícitas de respuesta para reducir ambigüedad innecesaria"
      : "Set explicit response expectations up front to reduce unnecessary ambiguity";

    const interactions = generateTraitInteractions(report, locale);
    const primaryInteraction = interactions[0];
    const interactionBlock = primaryInteraction
      ? isEs
        ? `\n\n## INTERACCIÓN CLAVE (${primaryInteraction.evidenceCitation})\n**${primaryInteraction.title}:** ${primaryInteraction.observation}`
        : `\n\n## KEY INTERACTION (${primaryInteraction.evidenceCitation})\n**${primaryInteraction.title}:** ${primaryInteraction.observation}`
      : "";

    return isEs
      ? `## LA VERDAD INCÓMODA
${uncomfortableTruth}

## MARCO ESTRATÉGICO
${strategicFramework}${interactionBlock}

## ESTRATEGIA DE SUBÍNDICES
${subIndicesStrategy}

## DINÁMICA RELACIONAL
${relationalDynamics}

## EL MARCO PSYPHER
1. ${playbook1}.
2. ${playbook2}.
3. ${playbook3}.`
      : `## THE UNCOMFORTABLE TRUTH
${uncomfortableTruth}

## STRATEGIC FRAMEWORK
${strategicFramework}${interactionBlock}

## SUB-INDICES STRATEGY
${subIndicesStrategy}

## RELATIONAL DYNAMICS
${relationalDynamics}

## THE PSYPHER FRAMEWORK
1. ${playbook1}.
2. ${playbook2}.
3. ${playbook3}.`;
  }
}
