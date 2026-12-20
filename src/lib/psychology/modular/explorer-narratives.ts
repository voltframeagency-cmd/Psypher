import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import type { Neo120DomainAnalysis } from "@/lib/psychology/modular/neo120-report";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";

export interface ExplorerFacetSummary {
  facetCode: string;
  facetLabel: string;
  score: number | null;
  rawMean: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
}

export interface ExplorerDimensionNarrative {
  domainId: BigFiveDomainId;
  domainLabel: string;
  score: number | null;
  spread: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
  eyebrow: string;
  headline: string;
  interpretation: string;
  reflectionQuestion: string;
  connectionRationale: string;
  measurementLimitation: string;
  facets: ExplorerFacetSummary[];
}

interface NarrativeSeed {
  eyebrow: string;
  headline: string;
  reflectionQuestion: string;
  connectionContext: string;
}

const DOMAIN_SEEDS: Record<
  Neo120Locale,
  Record<BigFiveDomainId, Record<"high" | "balanced" | "low", NarrativeSeed>>
> = {
  en: {
    AGREEABLENESS: {
      high: {
        eyebrow: "Interpersonal Harmony",
        headline: "You may be the person others feel comfortable approaching.",
        reflectionQuestion:
          "When you make room for everyone else's concerns, how often do you reserve equal room for your own?",
        connectionContext:
          "Whether strong warmth and trust translate into difficulty setting boundaries depends on additional characteristics and circumstances, such as assertiveness and team norms.",
      },
      balanced: {
        eyebrow: "Warmth & Boundaries",
        headline: "Where do you draw the line between harmony and candor?",
        reflectionQuestion:
          "Think about a recent disagreement. Did you lean first toward softening the tension or naming the core constraint plainly?",
        connectionContext:
          "Mid-range agreeableness often reflects flexibility across contexts rather than a fixed middle habit—examining the six facets below clarifies where warmth or directness leads.",
      },
      low: {
        eyebrow: "Direct Candor",
        headline: "You may prefer naming hard truths before polite comfort.",
        reflectionQuestion:
          "When a conversation slows down, does a moment of listening unlock faster progress than pressing straight to the point?",
        connectionContext:
          "Lower scores on cooperation or trust describe candor and skepticism in self-report—not hostility or lack of care for colleagues.",
      },
    },
    OPENNESS: {
      high: {
        eyebrow: "Conceptual Range",
        headline: "You likely spot fresh angles before a room commits.",
        reflectionQuestion:
          "When a new idea sparks energy mid-week, pause to ask whether it solves a bottleneck or simply outshines routine maintenance.",
        connectionContext:
          "High openness combines distinct facets—imagination, aesthetics, intellect, and flexibility—so real-world curiosity depends on which specific facets stand highest.",
      },
      balanced: {
        eyebrow: "Grounded Curiosity",
        headline: "Which ideas earn your curiosity, and which feel like noise?",
        reflectionQuestion:
          "Think about the last familiar routine you kept untouched. Did it stay because it still serves you well or because exploring an option felt costly?",
        connectionContext:
          "A mid-range openness average can hide sharp contrasts between abstract interest and practical preference; inspect the six underlying facets to see what drives your balance.",
      },
      low: {
        eyebrow: "Practical Continuity",
        headline: "You may anchor teams when shiny detours pull focus away.",
        reflectionQuestion:
          "On a low-risk task this week, what might happen if you gave one unfamiliar method a brief thirty-minute trial?",
        connectionContext:
          "Preference for the proven and concrete reflects practical orientation, not rigidity or resistance to learning when evidence is clear.",
      },
    },
    CONSCIENTIOUSNESS: {
      high: {
        eyebrow: "Structured Follow-Through",
        headline: "People likely notice the care built into your finished work.",
        reflectionQuestion:
          "Where might a crisp, reversible first pass protect your energy without meaningfully lowering the standard that matters?",
        connectionContext:
          "Elevated conscientiousness spans organization, duty, achievement striving, and caution—how demanding or flexible it feels depends on which facets drive the total.",
      },
      balanced: {
        eyebrow: "Structure & Flexibility",
        headline: "How much structure do you actually need?",
        reflectionQuestion:
          "Think about the last project you completed. Was it the satisfaction of finishing, responsibility to someone else, or the structure of a deadline that kept you moving?",
        connectionContext:
          "Scores near the middle of conscientiousness carry limited certainty on their own—the revealing pattern sits inside which facets come naturally and which ask for deliberate scaffolding.",
      },
      low: {
        eyebrow: "Adaptive Pacing",
        headline: "You may stay light and agile where rigid plans stall out.",
        reflectionQuestion:
          "Which single lightweight reminder would free your mind from juggling unfinished loops without making your week feel boxed in?",
        connectionContext:
          "Lower structured-routine scores describe preference for spontaneity over checklists; they do not measure intelligence, capability, or commitment to outcomes.",
      },
    },
    EXTRAVERSION: {
      high: {
        eyebrow: "Interactive Energy",
        headline: "You may help stalled conversations regain forward motion.",
        reflectionQuestion:
          "After proposing a clear direction, what emerges if you leave a few quiet seconds for slower thinkers to step in?",
        connectionContext:
          "High extraversion can reflect either warm sociability or directive pace—two very different styles—so the six facets below clarify how your energy shows up.",
      },
      balanced: {
        eyebrow: "Energy Calibration",
        headline: "Which settings recharge you, and which quietly drain you?",
        reflectionQuestion:
          "Look back over your last demanding week. Were you energized more by live dialogue or by protected quiet blocks?",
        connectionContext:
          "A moderate extraversion total often blends contrasting social and assertive facets rather than uniform neutrality across all situations.",
      },
      low: {
        eyebrow: "Focused Depth",
        headline: "You may do your clearest thinking with room to step back.",
        reflectionQuestion:
          "Where could a short three-line written note share your conclusion early without asking you to dominate a live room?",
        connectionContext:
          "Lower extraversion reflects preference for quieter pacing and smaller stimulation—not shyness, lack of leadership, or disinterest in people.",
      },
    },
    NEUROTICISM: {
      high: {
        eyebrow: "Early Signal Sensitivity",
        headline: "You may notice subtle friction long before others flag it.",
        reflectionQuestion:
          "When an internal warning feels urgent today, ask whether it points to an irreversible risk or simply asks for extra certainty on a small step.",
        connectionContext:
          "Emotional sensitivity covers distinct reactions—worry, frustration, self-awareness, and stress load—so practical impact depends heavily on context and support.",
      },
      balanced: {
        eyebrow: "Emotional Calibration",
        headline: "What helps you notice quiet strain before it piles up?",
        reflectionQuestion:
          "Think back to your last demanding stretch. Which subtle signal appeared first before fatigue caught your attention?",
        connectionContext:
          "Mid-range sensitivity suggests situational responsiveness rather than constant calm or persistent distress; inspect individual facets for where tension gathers first.",
      },
      low: {
        eyebrow: "Steady Equanimity",
        headline: "You may hold an unusually calm floor when timelines compress.",
        reflectionQuestion:
          "Which quiet warning sign or teammate concern deserves a second glance this week even while everything feels steady?",
        connectionContext:
          "Lower scores indicate fewer self-reported stress reactions; pairing steadiness with deliberate check-ins helps avoid missing subtler strain around you.",
      },
    },
  },
  es: {
    AGREEABLENESS: {
      high: {
        eyebrow: "Armonía Interpersonal",
        headline: "Quizá seas la persona a la que otros se acercan con confianza.",
        reflectionQuestion:
          "Cuando abres espacio a las preocupaciones de los demás, ¿con qué frecuencia reservas un espacio igual para las tuyas?",
        connectionContext:
          "Que una fuerte calidez y confianza deriven en dificultad para poner límites depende de otros rasgos y del contexto, como la asertividad y las normas del grupo.",
      },
      balanced: {
        eyebrow: "Calidez y Límites",
        headline: "¿Dónde trazas la línea entre armonía y franqueza?",
        reflectionQuestion:
          "Piensa en un desacuerdo reciente. ¿Buscaste primero suavizar la tensión o nombrar la restricción central con claridad?",
        connectionContext:
          "Un promedio central suele reflejar flexibilidad según la situación; observar las seis facetas muestra cuándo lidera la cercanía y cuándo la firmeza.",
      },
      low: {
        eyebrow: "Franqueza Directa",
        headline: "Tal vez prefieras nombrar verdades difíciles antes que suavizarlas.",
        reflectionQuestion:
          "Cuando una charla se frena, ¿una pausa real de escucha desbloquea acuerdos más rápido que ir directo a la réplica?",
        connectionContext:
          "Puntuaciones más bajas en cooperación o confianza describen franqueza y escepticismo en autoinforme, no hostilidad ni falta de cuidado.",
      },
    },
    OPENNESS: {
      high: {
        eyebrow: "Amplitud Conceptual",
        headline: "Probablemente detectas ángulos nuevos antes que la sala cierre.",
        reflectionQuestion:
          "Cuando surge una idea estimulante a mitad de semana, pregúntate si resuelve un cuello de botella real o solo eclipsa tareas rutinarias.",
        connectionContext:
          "La apertura alta combina imaginación, estética, intelecto y flexibilidad; su expresión real depende de qué facetas destaquen más.",
      },
      balanced: {
        eyebrow: "Curiosidad Anclada",
        headline: "¿Qué ideas despiertan tu curiosidad y cuáles se sienten ruido?",
        reflectionQuestion:
          "Piensa en la última rutina que mantuviste sin cambios. ¿Siguió ahí porque funciona bien o porque probar algo distinto parecía costoso?",
        connectionContext:
          "Un nivel medio en apertura puede ocultar contrastes entre interés conceptual y preferencia práctica; revisa las seis facetas para ver tu equilibrio.",
      },
      low: {
        eyebrow: "Continuidad Práctica",
        headline: "Tal vez des estabilidad cuando los desvíos llamativos distraen.",
        reflectionQuestion:
          "En una tarea de bajo riesgo esta semana, ¿qué ocurriría si probaras un método nuevo durante treinta minutos?",
        connectionContext:
          "La preferencia por lo concreto y probado refleja criterio práctico, no rigidez ni rechazo al aprendizaje ante evidencia clara.",
      },
    },
    CONSCIENTIOUSNESS: {
      high: {
        eyebrow: "Seguimiento Estructurado",
        headline: "Otros suelen notar el cuidado presente en tu trabajo terminado.",
        reflectionQuestion:
          "¿Dónde una primera pasada clara y reversible protegería tu energía sin bajar el estándar que de verdad importa?",
        connectionContext:
          "Una responsabilidad elevada reúne orden, deber, logro y cautela; cuánto exige o flexibiliza depende de qué facetas impulsen el total.",
      },
      balanced: {
        eyebrow: "Estructura y Flexibilidad",
        headline: "¿Cuánta estructura necesitas realmente?",
        reflectionQuestion:
          "Piensa en el último proyecto que cerraste. ¿Te sostuvo la satisfacción de terminar, el compromiso con otra persona o un plazo claro?",
        connectionContext:
          "Una puntuación media de responsabilidad ofrece poca certeza por sí sola: lo revelador está en qué facetas surgen con soltura y cuáles piden apoyo deliberado.",
      },
      low: {
        eyebrow: "Ritmo Adaptativo",
        headline: "Quizá te muevas ágil donde los planes rígidos se frenan.",
        reflectionQuestion:
          "¿Qué único recordatorio ligero te liberaría de cargar cabos sueltos sin sentir que tu semana queda encajonada?",
        connectionContext:
          "Puntuaciones más bajas en rutina estructurada expresan preferencia por flexibilidad sobre listas; no miden capacidad ni compromiso.",
      },
    },
    EXTRAVERSION: {
      high: {
        eyebrow: "Energía Interactiva",
        headline: "Tal vez ayudes a que conversaciones frenadas retomen impulso.",
        reflectionQuestion:
          "Tras proponer un rumbo claro, ¿qué aparece si dejas unos segundos de silencio para que intervengan voces más pausadas?",
        connectionContext:
          "La extraversión alta puede reflejar sociabilidad cálida o impulso directivo; las seis facetas precisan cómo se expresa tu energía.",
      },
      balanced: {
        eyebrow: "Calibración de Energía",
        headline: "¿Qué entornos te recargan y cuáles te agotan en silencio?",
        reflectionQuestion:
          "Repasa tu última semana exigente. ¿Te dio más energía el diálogo en vivo o los bloques tranquilos protegidos?",
        connectionContext:
          "Un promedio intermedio suele combinar facetas sociales y asertivas distintas, no una neutralidad idéntica en todas las situaciones.",
      },
      low: {
        eyebrow: "Profundidad Focalizada",
        headline: "Quizá pienses con mayor nitidez cuando tienes espacio para pausar.",
        reflectionQuestion:
          "¿Dónde una nota escrita de tres líneas compartiría tu criterio temprano sin exigirte dominar una reunión?",
        connectionContext:
          "Una extraversión más baja refleja preferencia por entornos calmos y menos estimulación, no timidez ni falta de liderazgo.",
      },
    },
    NEUROTICISM: {
      high: {
        eyebrow: "Sensibilidad Temprana",
        headline: "Quizá percibas fricciones sutiles antes de que otros las señalen.",
        reflectionQuestion:
          "Cuando una alerta interna se sienta urgente hoy, distingue si apunta a un riesgo irreversible o solo pide certeza extra en un paso pequeño.",
        connectionContext:
          "La sensibilidad emocional agrupa inquietud, frustración, autoconciencia y carga ante presión; su efecto real depende del contexto y el apoyo.",
      },
      balanced: {
        eyebrow: "Calibración Emocional",
        headline: "¿Qué te ayuda a notar el cansancio antes de que se acumule?",
        reflectionQuestion:
          "Recuerda tu último tramo exigente. ¿Qué señal discreta apareció primero antes de que la fatiga se volviera evidente?",
        connectionContext:
          "Una sensibilidad intermedia sugiere respuesta situacional más que calma constante o alerta continua; observa qué facetas reaccionan primero.",
      },
      low: {
        eyebrow: "Serenidad Constante",
        headline: "Tal vez sostengas una base muy serena cuando aprietan los plazos.",
        reflectionQuestion:
          "¿Qué señal discreta o inquietud de un compañero merece una segunda mirada esta semana aunque todo parezca tranquilo?",
        connectionContext:
          "Puntuaciones bajas indican menos reacciones de estrés autoinformadas; revisar señales sutiles evita pasar por alto fatiga ajena.",
      },
    },
  },
};

function buildBand(
  score: number | null
): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= 65) return "high";
  if (score <= 35) return "low";
  return "balanced";
}

export function buildExplorerDimensionNarrative(
  domainAnalysis: Neo120DomainAnalysis,
  locale: Neo120Locale
): ExplorerDimensionNarrative {
  const domainId = domainAnalysis.domainId as BigFiveDomainId;
  const band = buildBand(domainAnalysis.score);
  const es = locale === "es";

  const facets: ExplorerFacetSummary[] = domainAnalysis.facets.map((f) => ({
    facetCode: f.facetCode,
    facetLabel: f.facetLabel,
    score: f.score,
    rawMean: f.rawMean,
    band: f.band,
  }));

  const measurementLimitation = es
    ? "Puntuación lineal 0–100 basada en medias brutas de autoinforme (no normativa; no representa percentil poblacional ni evaluación clínica)."
    : "Raw linear 0–100 self-report mean (non-normative; not a population percentile or clinical score).";

  if (band === "insufficient_information" || domainAnalysis.score === null) {
    return {
      domainId,
      domainLabel: domainAnalysis.label,
      score: null,
      spread: null,
      band: "insufficient_information",
      eyebrow: es ? "Información pendiente" : "Additional responses needed",
      headline: es
        ? `Aún no hay respuestas suficientes para explorar ${domainAnalysis.label}.`
        : `More responses are needed before exploring ${domainAnalysis.label}.`,
      interpretation: es
        ? "Completa los ítems pendientes de este dominio para mostrar un perfil de seis facetas y una reflexión personalizada."
        : "Complete the remaining items in this domain to unlock a six-facet breakdown and grounded reflection.",
      reflectionQuestion: es
        ? "¿Qué parte de este dominio sientes más difícil de resumir en una sola respuesta?"
        : "Which part of this domain feels hardest to summarize in a single rating?",
      connectionRationale: es
        ? "Psypher no rellena ni supone puntuaciones faltantes."
        : "Psypher never fills in or assumes missing scores.",
      measurementLimitation,
      facets,
    };
  }

  const seed = DOMAIN_SEEDS[locale][domainId][band];
  const scored = [...facets]
    .filter((f): f is ExplorerFacetSummary & { score: number } => f.score !== null)
    .sort((a, b) => b.score - a.score);
  const high = scored[0];
  const low = scored[scored.length - 1];
  const spread = domainAnalysis.spread ?? 0;

  let interpretation: string;
  if (spread >= 25 && high && low) {
    interpretation = es
      ? `Tu promedio general en ${domainAnalysis.label} (${domainAnalysis.score}/100) reúne facetas con perfiles distintos: ${high.facetLabel} (${high.score}/100) destaca claramente frente a ${low.facetLabel} (${low.score}/100). Conviene leer las seis facetas antes de sacar conclusiones amplias.`
      : `Your overall ${domainAnalysis.label} score (${domainAnalysis.score}/100) spans noticeably different habits: ${high.facetLabel} (${high.score}/100) stands well above ${low.facetLabel} (${low.score}/100). Reading all six facets avoids flattening that nuance.`;
  } else if (band === "balanced" && high && low) {
    interpretation = es
      ? `Tus respuestas se ubican en la franja intermedia de ${domainAnalysis.label} (${domainAnalysis.score}/100), donde ${high.facetLabel} (${high.score}/100) se inclina ligeramente más alto que ${low.facetLabel} (${low.score}/100). Lo revelador es qué aspectos te resultan naturales y cuáles piden intención.`
      : `Your responses fall within the middle range of ${domainAnalysis.label} (${domainAnalysis.score}/100), with ${high.facetLabel} (${high.score}/100) leaning slightly higher than ${low.facetLabel} (${low.score}/100). The revealing question is which parts come naturally and which ask for deliberate effort.`;
  } else if (high && low) {
    interpretation = es
      ? `En ${domainAnalysis.label} (${domainAnalysis.score}/100), tu patrón se apoya con claridad en ${high.facetLabel} (${high.score}/100) y mantiene un matiz propio en ${low.facetLabel} (${low.score}/100). Las tendencias amplias se expresan siempre según la situación y el entorno.`
      : `Across ${domainAnalysis.label} (${domainAnalysis.score}/100), your pattern leans most visibly toward ${high.facetLabel} (${high.score}/100) with distinct texture in ${low.facetLabel} (${low.score}/100). Broad traits always interact with context and role demands.`;
  } else {
    interpretation = seed.connectionContext;
  }

  const connectionRationale =
    scored.length >= 2
      ? es
        ? `Tus respuestas reflejan ${high.facetLabel} en ${high.score}/100 junto a ${low.facetLabel} en ${low.score}/100. ${seed.connectionContext}`
        : `Your responses show ${high.facetLabel} at ${high.score}/100 alongside ${low.facetLabel} at ${low.score}/100. ${seed.connectionContext}`
      : seed.connectionContext;

  return {
    domainId,
    domainLabel: domainAnalysis.label,
    score: domainAnalysis.score,
    spread: domainAnalysis.spread,
    band,
    eyebrow: seed.eyebrow,
    headline: seed.headline,
    interpretation,
    reflectionQuestion: seed.reflectionQuestion,
    connectionRationale,
    measurementLimitation,
    facets,
  };
}
