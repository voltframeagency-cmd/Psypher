import type { HybridReport } from "@/lib/psychology/scoring";

export interface TraitInteractionInsight {
  id: string;
  title: string;
  category:
    | "execution"
    | "decision"
    | "communication"
    | "conflict"
    | "relational"
    | "blind_spot";
  evidenceCitation: string;
  provenance: "directly_assessed" | "derived_interpretation";
  observation: string;
  advantage: string;
  blindSpot: string;
  experiment: string;
}

function pct(val: number | undefined, alreadyNormalized: boolean): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return 50;
  if (alreadyNormalized) return Math.max(0, Math.min(100, Math.round(val)));
  return Math.max(0, Math.min(100, Math.round(((val - 1) / 4) * 100)));
}

function getBfiPct(report: HybridReport) {
  const b = report.selfReport?.bfi || {};
  const isNorm =
    typeof b.Openness === "number" ||
    typeof b.Conscientiousness === "number" ||
    typeof b.Extraversion === "number" ||
    typeof b.Agreeableness === "number" ||
    typeof b.Neuroticism === "number";
  return {
    O: pct(b.OPEN_MINDEDNESS ?? b.Openness, isNorm),
    C: pct(b.CONSCIENTIOUSNESS ?? b.Conscientiousness, isNorm),
    E: pct(b.EXTRAVERSION ?? b.Extraversion, isNorm),
    A: pct(b.AGREEABLENESS ?? b.Agreeableness, isNorm),
    N: pct(b.NEGATIVE_EMOTIONALITY ?? b.Neuroticism, isNorm),
  };
}

function getDtPct(report: HybridReport) {
  const d = report.selfReport?.darkTriad || {};
  const isNorm =
    typeof d.Machiavellianism === "number" ||
    typeof d.Narcissism === "number" ||
    typeof d.Psychopathy === "number";
  return {
    M: pct(d.MACHIAVELLIANISM ?? d.Machiavellianism, isNorm),
    Na: pct(d.NARCISSISM ?? d.Narcissism, isNorm),
    P: pct(d.PSYCHOPATHY ?? d.Psychopathy, isNorm),
  };
}

/**
 * Evidence-traceable multi-trait interaction engine.
 * Every generated insight cites the exact underlying self-report percentages
 * that triggered it — zero Barnum boilerplate, zero clinical claims, zero
 * unsupported occupational predictions.
 */
export function generateTraitInteractions(
  report: HybridReport,
  locale?: string
): TraitInteractionInsight[] {
  const isEs = locale === "es";
  const { O, C, E, A, N } = getBfiPct(report);
  const { M, Na, P } = getDtPct(report);
  const style = String(report.selfReport?.attachment?.Style || "Secure");
  const insights: TraitInteractionInsight[] = [];

  const push = (
    item: TraitInteractionInsight
  ) => {
    insights.push(item);
  };

  // 1. Openness + Conscientiousness interactions
  if (O >= 65 && C <= 40) {
    push({
      id: "high_o_low_c",
      title: isEs ? "Ideación Divergente vs. Deriva de Ejecución" : "Divergent Ideation vs. Execution Drift",
      category: "execution",
      evidenceCitation: `Openness ${O}%, Conscientiousness ${C}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Tu Apertura (${O}%) supera ampliamente tu Responsabilidad (${C}%). Generas posibilidades con rapidez, pero los sistemas rígidos suelen sentirse restrictivos.`
        : `Your Openness (${O}%) substantially exceeds your Conscientiousness (${C}%). You generate options rapidly, while rigid follow-through systems can feel constraining.`,
      advantage: isEs
        ? "Alta agilidad conceptual en fases tempranas, resolución creativa de problemas y descubrimiento de ángulos inéditos."
        : "Strong early-stage conceptual agility, creative reframing, and spotting non-obvious angles before peers do.",
      blindSpot: isEs
        ? "Abrir más frentes de los que terminas cuando la novedad disminuye."
        : "Starting more initiatives than you finish once the initial novelty fades.",
      experiment: isEs
        ? "Limita tus proyectos activos a dos durante 7 días y define un único entregable observable antes de abrir una idea nueva."
        : "Cap active projects at two for seven days and ship one concrete artifact before opening a new idea.",
    });
  } else if (O >= 65 && C >= 65) {
    push({
      id: "high_o_high_c",
      title: isEs ? "Innovación Estructurada" : "Structured Innovation",
      category: "execution",
      evidenceCitation: `Openness ${O}%, Conscientiousness ${C}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Combinas alta Apertura (${O}%) con alta Responsabilidad (${C}%), uniendo visión exploratoria y disciplina de entrega.`
        : `You pair high Openness (${O}%) with high Conscientiousness (${C}%), blending exploratory thinking with reliable execution.`,
      advantage: isEs
        ? "Conviertes ideas ambiguas en sistemas replicables sin perder el rigor operativo."
        : "Turns ambiguous ideas into repeatable systems without losing operational rigor.",
      blindSpot: isEs
        ? "Sobre-arquitecturar soluciones antes de validar si otros necesitan ese nivel de detalle."
        : "Over-engineering solutions before testing whether stakeholders need that level of polish.",
      experiment: isEs
        ? "En tu próximo proyecto, entrega una versión deliberadamente mínima al 70% de acabado para recopilar retroalimentación real."
        : "Ship one intentionally minimal version at 70% polish this week to gather real feedback before refining.",
    });
  } else if (O <= 40 && C >= 65) {
    push({
      id: "low_o_high_c",
      title: isEs ? "Fiabilidad Estructurada y Fricción al Cambio" : "Structured Reliability & Change Friction",
      category: "execution",
      evidenceCitation: `Openness ${O}%, Conscientiousness ${C}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Tu Responsabilidad (${C}%) combinada con menor Apertura (${O}%) favorece procesos probados y previsibilidad.`
        : `High Conscientiousness (${C}%) paired with lower Openness (${O}%) favors proven workflows and predictability.`,
      advantage: isEs
        ? "Ejecución consistente, cumplimiento puntual y baja dispersión en operaciones críticas."
        : "Consistent execution, dependable timelines, and steady operational focus.",
      blindSpot: isEs
        ? "Descartar demasiado pronto propuestas experimentales que aún no muestran datos históricos."
        : "Dismissing unproven ideas too early when historical benchmarks do not yet exist.",
      experiment: isEs
        ? "Reserva 30 minutos esta semana para probar una alternativa pequeña sin optimizarla previamente."
        : "Test one small unfamiliar method for 30 minutes this week before judging it against your established playbook.",
    });
  }

  // 2. Conscientiousness + Emotional Sensitivity
  if (C >= 65 && N >= 60) {
    push({
      id: "high_c_high_n",
      title: isEs ? "Vigilancia de Precisión y Presión Interna" : "Precision Vigilance & Burnout Pressure",
      category: "blind_spot",
      evidenceCitation: `Conscientiousness ${C}%, Emotional Sensitivity ${N}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Altos estándares (${C}%) junto a alta Sensibilidad Emocional (${N}%) amplifican tu atención al error y al riesgo.`
        : `High standards (${C}%) paired with elevated Emotional Sensitivity (${N}%) sharpen error detection while increasing internal pressure.`,
      advantage: isEs
        ? "Anticipación temprana de fallos y calidad técnica difícil de pasar por alto."
        : "Early detection of edge cases and strong commitment to quality under scrutiny.",
      blindSpot: isEs
        ? "Confundir una pequeña imperfección con un fallo serio y prolongar innecesariamente la revisión."
        : "Treating minor imperfections as major failures and stretching review cycles past diminishing returns.",
      experiment: isEs
        ? "Etiqueta cada tarea esta semana como 'reversible' o 'crítica' y fija un límite de tiempo estricto para las reversibles."
        : "Label each task this week as reversible or critical, and time-box reversible decisions to a single pass.",
    });
  }

  // 3. Extraversion + Agreeableness
  if (E >= 65 && A <= 40) {
    push({
      id: "high_e_low_a",
      title: isEs ? "Asertividad Social Directa" : "Direct Social Assertion",
      category: "communication",
      evidenceCitation: `Extraversion ${E}%, Agreeableness ${A}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Energía social alta (${E}%) con menor complacencia (${A}%) produce un estilo comunicativo frontal y rápido.`
        : `High Extraversion (${E}%) with lower Agreeableness (${A}%) creates a candid, pace-setting communication style.`,
      advantage: isEs
        ? "Desbloquea debates estancados y hace explícitos los desacuerdos relevantes."
        : "Cuts through polite stalemates and surfaces core trade-offs quickly.",
      blindSpot: isEs
        ? "Que colegas más reservados perciban tu claridad como presión o descalificación."
        : "Quieter collaborators may read directness as pressure and withhold useful dissent.",
      experiment: isEs
        ? "Después de exponer tu postura en una reunión, pregunta en silencio: '¿Qué riesgo estoy pasando por alto?'"
        : "Immediately after stating your view in a meeting, pause and ask: 'What risk am I overlooking here?'",
    });
  } else if (E <= 40 && O >= 65) {
    push({
      id: "low_e_high_o",
      title: isEs ? "Profundidad Conceptual Silenciosa" : "Quiet Conceptual Depth",
      category: "communication",
      evidenceCitation: `Extraversion ${E}%, Openness ${O}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Baja Extraversión (${E}%) y alta Apertura (${O}%) favorecen la síntesis profunda antes de hablar.`
        : `Lower Extraversion (${E}%) with high Openness (${O}%) favors deep internal synthesis before speaking.`,
      advantage: isEs
        ? "Aportes bien pensados, escritura clara y perspectiva estratégica no reactiva."
        : "Well-formed insights, strong written reasoning, and non-reactive strategic perspective.",
      blindSpot: isEs
        ? "Que tus mejores ideas no influyan simplemente porque llegan después del debate rápido."
        : "Strong ideas arriving after fast-moving verbal meetings have already locked direction.",
      experiment: isEs
        ? "Envía un resumen breve de tres puntos por escrito antes de tu próxima decisión grupal importante."
        : "Circulate a concise three-bullet written perspective before your next major group discussion.",
    });
  } else if (E <= 40 && A <= 40) {
    push({
      id: "low_e_low_a",
      title: isEs ? "Independencia Analítica Reservada" : "Reserved Analytical Independence",
      category: "decision",
      evidenceCitation: `Extraversion ${E}%, Agreeableness ${A}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Menor necesidad social (${E}%) y baja complacencia (${A}%) sostienen decisiones muy autónomas.`
        : `Lower Extraversion (${E}%) and lower Agreeableness (${A}%) reinforce autonomous, objective decision-making.`,
      advantage: isEs
        ? "Baja susceptibilidad al pensamiento de grupo y alta tolerancia al desacuerdo sereno."
        : "Low susceptibility to groupthink and strong comfort holding an unpopular evidence-based position.",
      blindSpot: isEs
        ? "Comunicar la conclusión final sin mostrar el razonamiento previo que ayudaría a otros a sumarse."
        : "Sharing final conclusions without the intermediate reasoning others need to get on board.",
      experiment: isEs
        ? "Incluye explícitamente 'lo que consideré y descarté' en tu próxima recomendación escrita."
        : "Include a brief 'options considered and ruled out' note in your next written recommendation.",
    });
  }

  // 4. Low Neuroticism + Low Agreeableness
  if (N <= 35 && A <= 40) {
    push({
      id: "low_n_low_a",
      title: isEs ? "Serenidad Pragmática bajo Presión" : "Detached Crisis Composure",
      category: "conflict",
      evidenceCitation: `Emotional Sensitivity ${N}%, Agreeableness ${A}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Baja reactividad emocional (${N}%) combinada con franqueza directa (${A}%) mantiene la claridad en escenarios tensos.`
        : `Low emotional reactivity (${N}%) paired with direct candor (${A}%) keeps thinking steady during friction.`,
      advantage: isEs
        ? "Toma de decisiones fría cuando otros dudan o evitan el conflicto."
        : "Steady triage and clear prioritization when others hesitate or soften hard realities.",
      blindSpot: isEs
        ? "Subestimar cuánto impacta el tono emocional en la confianza a largo plazo del equipo."
        : "Underestimating how strongly emotional acknowledgment affects long-term collaboration and buy-in.",
      experiment: isEs
        ? "En un desacuerdo esta semana, resume primero el objetivo legítimo de la otra persona antes de contraponer datos."
        : "In one disagreement this week, restate the other person's valid constraint before introducing your counter-point.",
    });
  }

  // 5. Agreeableness + Attachment
  if (A >= 60 && style.includes("Anxious")) {
    push({
      id: "high_a_anxious",
      title: isEs ? "Sobre-Adaptación y Fricción Silenciosa" : "Over-Accommodation & Quiet Resentment",
      category: "relational",
      evidenceCitation: `Agreeableness ${A}%, Attachment: ${style} · BFI-2-S / AAS-12`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Alta Amabilidad (${A}%) junto a un patrón ${style} incrementa la tendencia a ceder rápido para evitar tensión.`
        : `High Agreeableness (${A}%) paired with an ${style} pattern can prompt quick concessions to ease interpersonal tension.`,
      advantage: isEs
        ? "Alta sensibilidad hacia el clima del grupo y disposición genuina para cuidar acuerdos."
        : "Strong attunement to interpersonal climate and sincere investment in keeping commitments.",
      blindSpot: isEs
        ? "Aceptar condiciones que te desgastan y luego experimentar distancia o resentimiento acumulado."
        : "Accepting unsustainable compromises early and feeling drained or resentful later.",
      experiment: isEs
        ? "Antes de decir 'sí' a un compromiso relevante, pide 24 horas para confirmar tu capacidad real."
        : "Before saying yes to any significant request this week, take 24 hours to check your real capacity first.",
    });
  }

  // 6. Machiavellianism + Avoidant Attachment
  if (M >= 65 && style.includes("Avoidant")) {
    push({
      id: "high_m_avoidant",
      title: isEs ? "Autonomía Estratégica Protegida" : "Guarded Strategic Autonomy",
      category: "relational",
      evidenceCitation: `Machiavellianism ${M}%, Attachment: ${style} · DTDD / AAS-12`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Pragmatismo estratégico elevado (${M}%) junto a un patrón ${style} favorece mantener control sobre la información personal.`
        : `Elevated Machiavellianism (${M}%) combined with a ${style} attachment baseline favors selective disclosure and strong self-reliance.`,
      advantage: isEs
        ? "Límites firmes en negociaciones y menor vulnerabilidad ante dinámicas manipuladoras."
        : "Disciplined boundaries during negotiations and low susceptibility to impulsive social pressure.",
      blindSpot: isEs
        ? "Retener contexto útil incluso con colaboradores fiables, ralentizando la confianza mutua."
        : "Holding back useful context even with trustworthy partners, slowing mutual commitment.",
      experiment: isEs
        ? "Comparte de forma proactiva una prioridad o límite real con una persona de confianza esta semana."
        : "Proactively share one genuine priority or constraint with a trusted collaborator before being asked.",
    });
  }

  // 7. Narcissism / Psychopathy contrast
  if (Na >= 65 && P <= 35) {
    push({
      id: "high_n_low_p",
      title: isEs ? "Ambición Visible con Control de Impulsos" : "Visible Ambition with Impulse Restraint",
      category: "decision",
      evidenceCitation: `Narcissism ${Na}%, Psychopathy ${P}% · DTDD`,
      provenance: "directly_assessed",
      observation: isEs
        ? `Aspiración de reconocimiento (${Na}%) unida a baja impulsividad (${P}%): buscas impacto sin descuidar tu reputación.`
        : `Elevated Narcissism (${Na}%) paired with low Psychopathy (${P}%) suggests strong ambition anchored by reputational restraint.`,
      advantage: isEs
        ? "Presencia clara para defender proyectos y constancia para sostener estándares públicos."
        : "Strong ownership when presenting ideas and steady follow-through on visible commitments.",
      blindSpot: isEs
        ? "Invertir energía extra en la percepción externa cuando el problema requiere trabajo silencioso."
        : "Over-indexing on visible wins when quiet foundational work has higher long-term payoff.",
      experiment: isEs
        ? "Esta semana, cede el crédito explícito de un avance concreto a un colaborador que trabajó detrás de escena."
        : "Explicitly pass public credit for one tangible win to a contributor who worked behind the scenes.",
    });
  }

  // 8. Guaranteed profile-specific baseline interactions (ensures every profile has rich traceable content)
  if (insights.length < 3) {
    const bfiList = [
      { key: isEs ? "Apertura" : "Openness", val: O },
      { key: isEs ? "Responsabilidad" : "Conscientiousness", val: C },
      { key: isEs ? "Extraversión" : "Extraversion", val: E },
      { key: isEs ? "Amabilidad" : "Agreeableness", val: A },
      { key: isEs ? "Sensibilidad Emocional" : "Emotional Sensitivity", val: N },
    ].sort((x, y) => y.val - x.val);
    const top = bfiList[0];
    const bottom = bfiList[bfiList.length - 1];
    push({
      id: "trait_contrast_baseline",
      title: isEs
        ? `Contraste Central: ${top.key} vs. ${bottom.key}`
        : `Core Contrast: ${top.key} vs. ${bottom.key}`,
      category: "decision",
      evidenceCitation: `${top.key} ${top.val}%, ${bottom.key} ${bottom.val}% · BFI-2-S`,
      provenance: "directly_assessed",
      observation: isEs
        ? `La mayor brecha dentro de tu perfil Big Five separa ${top.key} (${top.val}%) de ${bottom.key} (${bottom.val}%). Ese contraste define tu estilo de adaptación cotidiano.`
        : `The widest spread inside your Big Five scores separates ${top.key} (${top.val}%) from ${bottom.key} (${bottom.val}%). That contrast anchors your day-to-day adaptation style.`,
      advantage: isEs
        ? `Tu tendencia más marcada (${top.key}) te da un punto de partida predecible bajo incertidumbre.`
        : `Your highest pole (${top.key}) gives you a dependable default under ambiguity.`,
      blindSpot: isEs
        ? `Las tareas que exigen más ${bottom.key} pueden sentirse desproporcionadamente costosas.`
        : `Tasks demanding sustained ${bottom.key} may feel disproportionately draining.`,
      experiment: isEs
        ? `Programa un bloque de 25 minutos para practicar una acción deliberada del polo ${bottom.key}.`
        : `Schedule one 25-minute block this week practicing a concrete habit from your ${bottom.key} side.`,
    });
  }

  return insights.slice(0, 4);
}
