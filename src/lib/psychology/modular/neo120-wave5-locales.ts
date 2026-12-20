import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";

export type TraitBand = "high" | "balanced" | "low";

export interface CoverTitleEntry {
  editorialTitle: string;
  subtitle: string;
}

export const COVER_TITLES: Record<
  Neo120Locale,
  Record<BigFiveDomainId | "BALANCED", CoverTitleEntry>
> = {
  en: {
    EXTRAVERSION: {
      editorialTitle: "The Radial Catalyst",
      subtitle: "Outward momentum, presence, and interactive energy profile",
    },
    OPENNESS: {
      editorialTitle: "The Refractive Strategist",
      subtitle: "Conceptual breadth, pattern curiosity, and adaptive thinking profile",
    },
    CONSCIENTIOUSNESS: {
      editorialTitle: "The Precision Architect",
      subtitle: "Structured follow-through, standards, and systematic execution profile",
    },
    AGREEABLENESS: {
      editorialTitle: "The Harmonizing Anchor",
      subtitle: "Relational trust, collaborative warmth, and steady alliance profile",
    },
    NEUROTICISM: {
      editorialTitle: "The Vigilant Barometer",
      subtitle: "Heightened emotional attunement, early risk scanning, and care profile",
    },
    BALANCED: {
      editorialTitle: "The Calibrated Generalist",
      subtitle: "Evenly balanced mid-band profile across all five broad dimensions",
    },
  },
  es: {
    EXTRAVERSION: {
      editorialTitle: "El Catalizador Radial",
      subtitle: "Perfil de impulso externo, presencia y energía interactiva",
    },
    OPENNESS: {
      editorialTitle: "El Estratega Refractivo",
      subtitle: "Perfil de amplitud conceptual, curiosidad y pensamiento adaptativo",
    },
    CONSCIENTIOUSNESS: {
      editorialTitle: "El Arquitecto de Precisión",
      subtitle: "Perfil de seguimiento estructurado, rigor y ejecución sistemática",
    },
    AGREEABLENESS: {
      editorialTitle: "El Ancla Armonizadora",
      subtitle: "Perfil de confianza relacional, calidez y alianza sostenida",
    },
    NEUROTICISM: {
      editorialTitle: "El Barómetro Vigilante",
      subtitle: "Perfil de sintonía emocional, detección temprana y cuidado riguroso",
    },
    BALANCED: {
      editorialTitle: "El Generalista Calibrado",
      subtitle: "Perfil equilibrado en franja central en las cinco dimensiones",
    },
  },
};

export interface DomainHiddenCostCopy {
  headline: string;
  strengthState: string;
  overextendedState: string;
  whatToWatchFor: string;
}

export const DOMAIN_HIDDEN_COSTS: Record<
  Neo120Locale,
  Record<BigFiveDomainId, Record<TraitBand, DomainHiddenCostCopy>>
> = {
  en: {
    OPENNESS: {
      high: {
        headline: "Expansive Sightlines vs. Scatter",
        strengthState: "You connect distant concepts quickly, spot unconventional options early, and keep problem-framing fresh when standard playbooks stall.",
        overextendedState: "Under heavy load, the same curiosity pulls focus across too many open threads—leaving promising prototypes half-finished while new ideas compete for attention.",
        whatToWatchFor: "Notice this week whether starting a fresh idea feels energizing right at the moment an existing project hits dull maintenance work.",
      },
      balanced: {
        headline: "Grounded Exploration vs. Quiet Deferral",
        strengthState: "You move fluidly between fresh exploration and practical execution, keeping creative debates tethered to real constraints.",
        overextendedState: "When pressure compresses schedules, balanced curiosity can default quietly to the safest familiar route even when a low-risk test would pay off.",
        whatToWatchFor: "Check which recurring routine stays untouched simply because it still functions adequately rather than because it remains optimal.",
      },
      low: {
        headline: "Concrete Reliability vs. Narrow Frame",
        strengthState: "You anchor teams in proven methods, clear facts, and practical deliverables without getting pulled sideways by shiny detours.",
        overextendedState: "In rapidly shifting contexts, strong preference for the tried-and-true can dismiss useful unfamiliar tools before they receive a fair small trial.",
        whatToWatchFor: "Ask yourself when skepticism rests on actual downside risk versus simple unfamiliarity with a new angle.",
      },
    },
    CONSCIENTIOUSNESS: {
      high: {
        headline: "Precision Architecture vs. Tight Slack",
        strengthState: "You bring dependable follow-through, organized standards, and calm execution rigor that others rely on when stakes are real.",
        overextendedState: "When stretched, high standards compress comfortable margin—turning discipline into overcommitment, slower pivoting, or reluctance to hand off rough drafts.",
        whatToWatchFor: "Notice this week where a quick reversible pass would protect your energy without meaningfully changing the outcome.",
      },
      balanced: {
        headline: "Flexible Structure vs. Drift at the Edges",
        strengthState: "You maintain core commitments reliably while staying adaptable enough to improvise when plans shift mid-week.",
        overextendedState: "During busy weeks without explicit checkpoints, moderate structure can let small administrative loops pile up silently until urgency forces a sprint.",
        whatToWatchFor: "Check whether one light mid-week written anchor would catch small obligations before they accumulate.",
      },
      low: {
        headline: "Adaptive Spontaneity vs. Unfinished Loops",
        strengthState: "You pivot smoothly in ambiguous moments, stay light under shifting rules, and avoid wasting time polishing low-value routines.",
        overextendedState: "In detail-heavy delivery phases, loose scaffolding creates avoidable friction—forcing late rushes when clear deadlines or tracking systems sit absent.",
        whatToWatchFor: "Explore whether one simple external cue or shared checklist buys back freedom instead of feeling restrictive.",
      },
    },
    EXTRAVERSION: {
      high: {
        headline: "Radial Momentum vs. Thin Bandwidth",
        strengthState: "You bring pace, presence, and interactive energy that moves stalled discussions forward and draws people into active engagement.",
        overextendedState: "Under continuous demand, sustained outward drive outpaces recovery—filling calendars with live contact while deep solo reflection shrinks.",
        whatToWatchFor: "Notice whether leaving quiet pauses after a key point invites insights that high momentum might otherwise pass right over.",
      },
      balanced: {
        headline: "Situational Energy vs. Mixed Signals",
        strengthState: "You adjust cleanly between active collaboration and quiet focus blocks, stepping forward when needed and listening comfortably otherwise.",
        overextendedState: "When expectations swing rapidly between solo depth and constant availability, switching costs can drain focus faster than either mode alone.",
        whatToWatchFor: "Check whether grouping live meetings into clear windows helps protect longer stretches of calm uninterrupted work.",
      },
      low: {
        headline: "Focused Depth vs. Unheard Context",
        strengthState: "You sustain independent concentration, think thoroughly before speaking, and bring composed steadiness to noisy or reactive settings.",
        overextendedState: "In fast-moving teams, quiet processing can unintentionally keep valuable conclusions private until after momentum has already locked a direction.",
        whatToWatchFor: "Notice this week where a concise three-line written note shares your perspective without requiring live small talk.",
      },
    },
    AGREEABLENESS: {
      high: {
        headline: "Relational Durability vs. Silent Weight",
        strengthState: "You build quick psychological ease, keep trust durable across disagreements, and notice the human cost behind ambitious plans.",
        overextendedState: "Under stretch, wanting to preserve harmony can turn into absorbing extra scope or softening necessary pushback until quiet fatigue builds.",
        whatToWatchFor: "Notice the moments when saying yes quickly protects short-term ease at the expense of a priority that genuinely matters.",
      },
      balanced: {
        headline: "Candid Collaboration vs. Shifting Stance",
        strengthState: "You combine genuine warmth and active listening with the willingness to hold firm limits when trade-offs become clear.",
        overextendedState: "In emotionally tense threads, balancing empathy with firmness can feel delicate—occasionally wobbling between softening too much or pivoting abruptly direct.",
        whatToWatchFor: "Check which single cue helps you name disagreement calmly while signaling respect for the relationship.",
      },
      low: {
        headline: "Unfiltered Clarity vs. Guarded Rooms",
        strengthState: "You surface hard trade-offs plainly, hold ground calmly under pushback, and avoid wasting cycles on polite ambiguity.",
        overextendedState: "When pace rises, blunt candor without a brief listening anchor can trigger defensiveness that slows adoption of genuinely strong ideas.",
        whatToWatchFor: "Test whether reflecting the other person's core constraint in one sentence makes your direct feedback land faster.",
      },
    },
    NEUROTICISM: {
      high: {
        headline: "Early Signal Scanning vs. Alert Fatigue",
        strengthState: "You spot emerging risks, subtle interpersonal shifts, and weak assumptions early—offering thoughtful preparedness when details matter.",
        overextendedState: "Under sustained load, that scanning lens stays switched on even for low-probability scenarios, draining energy through loops of anticipatory review.",
        whatToWatchFor: "Notice when an internal alarm is flagging a real high-impact issue versus asking for certainty on a reversible step.",
      },
      balanced: {
        headline: "Steady Calibration vs. Under-Signaled Load",
        strengthState: "You register realistic pressure without lingering overwhelm and rebound smoothly after demanding exchanges or setbacks.",
        overextendedState: "Because emotional steadiness usually feels manageable, subtle strain can stack quietly during long stretches until energy dips unexpectedly.",
        whatToWatchFor: "Check at Friday's close whether one draining pattern repeated quietly without earning a pause.",
      },
      low: {
        headline: "Composed Equanimity vs. Quiet Signals",
        strengthState: "You stay remarkably even-keeled through ambiguity, criticism, and tight deadlines, acting as a stabilizing presence for others.",
        overextendedState: "High composure can sometimes step past legitimate early friction—or move past a collaborator's fatigue before it feels fully acknowledged.",
        whatToWatchFor: "Ask yourself once this week which quiet warning sign deserves a second look even though everything feels calm.",
      },
    },
  },
  es: {
    OPENNESS: {
      high: {
        headline: "Visión Expansiva vs. Dispersión",
        strengthState: "Conectas ideas distantes con rapidez, detectas opciones poco obvias y renuevas el enfoque cuando las recetas estándar se agotan.",
        overextendedState: "Bajo carga intensa, esa misma curiosidad reparte foco entre demasiados frentes abiertos y compite con cerrar proyectos en curso.",
        whatToWatchFor: "Observa esta semana si abrir una idea nueva resulta especialmente tentador justo cuando un proyecto actual entra en fase rutinaria.",
      },
      balanced: {
        headline: "Exploración Anclada vs. Pausa Silenciosa",
        strengthState: "Alternas con soltura entre explorar alternativas y ejecutar pasos concretos, manteniendo la creatividad ligada a restricciones reales.",
        overextendedState: "Cuando la agenda se aprieta, la curiosidad equilibrada puede elegir en automático lo conocido incluso donde una prueba breve aportaría valor.",
        whatToWatchFor: "Revisa qué rutina repetitiva sigue intacta solo porque funciona aceptablemente y no porque siga siendo óptima.",
      },
      low: {
        headline: "Fiabilidad Concreta vs. Marco Estrecho",
        strengthState: "Anclas al equipo en métodos probados, hechos tangibles y entregables claros sin distraerte con desvíos llamativos.",
        overextendedState: "En entornos cambiantes, la preferencia por lo probado puede descartar herramientas útiles antes de darles una prueba pequeña y segura.",
        whatToWatchFor: "Evalúa cuándo tu escepticismo responde a riesgo real y cuándo solo a poca familiaridad con un ángulo nuevo.",
      },
    },
    CONSCIENTIOUSNESS: {
      high: {
        headline: "Arquitectura de Precisión vs. Margen Rígido",
        strengthState: "Aportas cumplimiento fiable, estándares ordenados y rigor constante en los que otros confían cuando el resultado importa.",
        overextendedState: "Bajo tensión sostenida, los estándares altos comprimen el margen de maniobra, frenando giros rápidos o dificultando delegar borradores.",
        whatToWatchFor: "Observa esta semana en qué tarea reversible una sola pasada protege tu energía sin alterar lo esencial.",
      },
      balanced: {
        headline: "Estructura Flexible vs. Deriva en Bordes",
        strengthState: "Sostienes compromisos clave con fiabilidad y mantienes margen para improvisar cuando las prioridades cambian a mitad de semana.",
        overextendedState: "En semanas exigentes sin hitos explícitos, la estructura moderada puede dejar pequeños pendientes acumulándose en silencio.",
        whatToWatchFor: "Comprueba si una nota breve a mitad de semana ordena cabos sueltos antes de que se vuelvan urgentes.",
      },
      low: {
        headline: "Espontaneidad Ágil vs. Cabos Abiertos",
        strengthState: "Te adaptas con naturalidad a escenarios ambiguos, te mueves ligero ante reglas cambiantes y evitas pulir rutinas de bajo valor.",
        overextendedState: "En fases de entrega con mucho detalle, la falta de estructura externa genera fricción evitable y cierres apresurados.",
        whatToWatchFor: "Explora si una señal externa sencilla te devuelve libertad en lugar de sentirse restrictiva.",
      },
    },
    EXTRAVERSION: {
      high: {
        headline: "Impulso Radial vs. Energía Repartida",
        strengthState: "Inyectas ritmo, presencia y energía interactiva que destraba conversaciones y moviliza a otros hacia la acción.",
        overextendedState: "Con demanda continua, ese empuje externo supera tu ritmo de recuperación y reduce los bloques tranquilos de reflexión.",
        whatToWatchFor: "Observa si dejar una breve pausa tras una propuesta abre aportes valiosos que la velocidad podría pasar por alto.",
      },
      balanced: {
        headline: "Energía Situacional vs. Coste de Cambio",
        strengthState: "Alternas bien entre colaboración activa y foco en solitario, tomando iniciativa cuando hace falta y escuchando con calma el resto del tiempo.",
        overextendedState: "Cuando el día salta continuamente entre trabajo profundo y disponibilidad constante, el cambio de modo agota más rápido.",
        whatToWatchFor: "Evalúa si agrupar reuniones en franjas claras protege tramos continuos de concentración serena.",
      },
      low: {
        headline: "Profundidad Focalizada vs. Voz Reservada",
        strengthState: "Sostienes concentración independiente, procesas antes de hablar y aportas serenidad en entornos ruidosos o reactivos.",
        overextendedState: "En equipos acelerados, tu procesamiento interno puede mantener conclusiones valiosas en silencio hasta después de cerrarse la decisión.",
        whatToWatchFor: "Observa dónde una nota escrita breve comparte tu criterio sin depender de conversación improvisada.",
      },
    },
    AGREEABLENESS: {
      high: {
        headline: "Durabilidad Relacional vs. Peso Silencioso",
        strengthState: "Generas comodidad psicológica rápida, cuidas la confianza en los desacuerdos y percibes el coste humano de cada plan.",
        overextendedState: "Bajo presión, priorizar armonía puede derivar en asumir alcance extra o suavizar objeciones necesarias hasta acumular cansancio.",
        whatToWatchFor: "Identifica cuándo un sí rápido protege la calma inmediata a costa de una prioridad que realmente necesitas cuidar.",
      },
      balanced: {
        headline: "Colaboración Franca vs. Ajuste Fino",
        strengthState: "Combinas cercanía y escucha genuina con capacidad para sostener límites claros cuando el intercambio lo requiere.",
        overextendedState: "En hilos tensos, equilibrar empatía y firmeza puede oscilar entre suavizar demasiado o volverse directo de golpe.",
        whatToWatchFor: "Revisa qué frase sencilla te ayuda a nombrar desacuerdo con calma sin perder calidez relacional.",
      },
      low: {
        headline: "Claridad sin Filtros vs. Sala Defensiva",
        strengthState: "Expones riesgos e intercambios con franqueza, sostienes postura ante presión y evitas ambigüedad cortés.",
        overextendedState: "Con prisa, la franqueza directa sin una breve señal de escucha puede activar respuestas defensivas que frenan buenas ideas.",
        whatToWatchFor: "Prueba resumir la restricción clave de la otra persona antes de tu objeción para ver si el diálogo avanza más rápido.",
      },
    },
    NEUROTICISM: {
      high: {
        headline: "Detección Temprana vs. Fatiga de Alerta",
        strengthState: "Detectas riesgos emergentes, matices relacionales y supuestos débiles con antelación, elevando la preparación donde importa.",
        overextendedState: "Bajo carga sostenida, ese radar permanece activo incluso frente a escenarios improbables y desgasta energía en revisiones repetidas.",
        whatToWatchFor: "Observa cuándo una alerta interna señala un riesgo real y cuándo solo busca certeza total en un paso reversible.",
      },
      balanced: {
        headline: "Calibración Serena vs. Strain Invisible",
        strengthState: "Registras presión realista sin saturación prolongada y recuperas estabilidad tras cierres exigentes o contratiempos.",
        overextendedState: "Como el temple suele sentirse manejable, la tensión acumulada puede pasar inadvertida durante semanas largas.",
        whatToWatchFor: "Revisa al cierre del viernes si un patrón desgastante se repitió en silencio sin recibir una pausa.",
      },
      low: {
        headline: "Temple Constante vs. Señales Tenues",
        strengthState: "Conservas serenidad notable ante incertidumbre, crítica y plazos ajustados, actuando como punto estable para el entorno.",
        overextendedState: "Mucha calma puede pasar de largo fricciones tempranas legítimas o avanzar más rápido que el ritmo de recuperación del equipo.",
        whatToWatchFor: "Pregúntate esta semana qué señal discreta merece una segunda mirada aunque todo se sienta tranquilo.",
      },
    },
  },
};

export interface ChapterTocDef {
  id: string;
  number: string;
  title: string;
  layerTag: string;
  provenance: "directly_assessed" | "derived_interpretation" | "modular_preview";
}

export const CHAPTER_DEFS: Record<Neo120Locale, ChapterTocDef[]> = {
  en: [
    { id: "ch-01", number: "01", title: "Executive Portrait", layerTag: "Layer 01 · Reveal", provenance: "directly_assessed" },
    { id: "ch-02", number: "02", title: "Personality Architecture", layerTag: "Layer 02 · Overview", provenance: "directly_assessed" },
    { id: "ch-03", number: "03", title: "Internal Contradictions", layerTag: "Layer 03 · Deep Dive", provenance: "derived_interpretation" },
    { id: "ch-04", number: "04", title: "Cost of Your Strengths", layerTag: "Layer 04 · Hidden Costs", provenance: "derived_interpretation" },
    { id: "ch-05", number: "05", title: "Blind Spots & Reflections", layerTag: "Layer 04 · Hidden Costs", provenance: "derived_interpretation" },
    { id: "ch-06", number: "06", title: "Under Pressure", layerTag: "Layer 05 · Manual", provenance: "derived_interpretation" },
    { id: "ch-07", number: "07", title: "Relationships & Conflict", layerTag: "Layer 05 · Manual", provenance: "modular_preview" },
    { id: "ch-08", number: "08", title: "Motivational Architecture", layerTag: "Layer 05 · Manual", provenance: "modular_preview" },
    { id: "ch-09", number: "09", title: "Development Plan", layerTag: "Layer 05 · Manual", provenance: "directly_assessed" },
  ],
  es: [
    { id: "ch-01", number: "01", title: "Retrato Ejecutivo", layerTag: "Capa 01 · Revelación", provenance: "directly_assessed" },
    { id: "ch-02", number: "02", title: "Arquitectura de Personalidad", layerTag: "Capa 02 · Resumen", provenance: "directly_assessed" },
    { id: "ch-03", number: "03", title: "Contradicciones Internas", layerTag: "Capa 03 · Profundidad", provenance: "derived_interpretation" },
    { id: "ch-04", number: "04", title: "El Coste de tus Fortalezas", layerTag: "Capa 04 · Costes Ocultos", provenance: "derived_interpretation" },
    { id: "ch-05", number: "05", title: "Puntos Ciegos y Reflexiones", layerTag: "Capa 04 · Costes Ocultos", provenance: "derived_interpretation" },
    { id: "ch-06", number: "06", title: "Bajo Presión", layerTag: "Capa 05 · Manual", provenance: "derived_interpretation" },
    { id: "ch-07", number: "07", title: "Relaciones y Conflicto", layerTag: "Capa 05 · Manual", provenance: "modular_preview" },
    { id: "ch-08", number: "08", title: "Arquitectura Motivacional", layerTag: "Capa 05 · Manual", provenance: "modular_preview" },
    { id: "ch-09", number: "09", title: "Plan de Desarrollo", layerTag: "Capa 05 · Manual", provenance: "directly_assessed" },
  ],
};

export const WAVE5_UI = {
  en: {
    coverEyebrow: "Layer 01 · Commissioned Profile Edition",
    reportIdLabel: "Dossier ID",
    materialLabel: "Material Signature",
    openingObsLabel: "Opening Observation",
    chaptersStripLabel: "9-Chapter Dossier Contents",
    execEyebrow: "Layer 02 · 60-Second Executive Overview",
    execHeading: "Signal at a Glance",
    dominantSignalLabel: "Dominant Signal",
    primaryTensionLabel: "Primary Tension",
    facetBalanceLabel: "30-Facet Distribution",
    highShort: "High",
    balancedShort: "Balanced",
    lowShort: "Low",
    hiddenCostsEyebrow: "Layer 04 · Chapter 04 · Trait Trade-Offs",
    hiddenCostsHeading: "The Cost of Your Strengths",
    hiddenCostsSub:
      "Every personality strength carries a context-dependent trade-off. Toggle each sculpture to inspect how the same measured tendency shifts under stretch.",
    tabStrength: "Strength",
    tabOverextended: "When Overextended",
    tabWatch: "What to Watch For",
    finnEyebrow: "Chapter 05 · Collaborative Reflection",
    finnHeading: "Blind Spots & Open Hypotheses",
    finnSub:
      "Ordered from self-verifying anchors to gentle testable questions—never absolute verdicts.",
    level1Label: "Level 1 · Grounded Anchors",
    level2Label: "Level 2 · Open Questions to Test",
    manualEyebrow: "Layer 05 · Personal Operating Manual",
    pressureHeading: "Chapter 06 · Under Pressure",
    adaptiveLabel: "Adaptive Response",
    stretchLabel: "Stretch Signals",
    recoveryLabel: "Recovery Cue",
    relationshipsHeading: "Chapter 07 · Relationships & Conflict",
    motivationsHeading: "Chapter 08 · Motivational Architecture",
    modularBadge: "Modular Preview · Separate Instrument Pending",
    assessedBadge: "Directly Assessed",
    derivedBadge: "Derived Synthesis",
    developmentHeading: "Chapter 09 · Personal Development Plan",
    developmentSub:
      "Obstacle-matched 7-day behavioral experiments linked directly to measured evidence—voluntary, reversible, and grounded in observable outcomes.",
    obstacleLabel: "Obstacle matched",
    triggerLabel: "Trigger cue",
    freshStartLabel: "Fresh-start window",
    derivedAssetNote: "Tension-graded visual pending bespoke NB3 regen",
    reusedAssetNote: "Interim curated Psypher NB3 prestige plate",
  },
  es: {
    coverEyebrow: "Capa 01 · Edición Personalizada de Perfil",
    reportIdLabel: "ID del Dossier",
    materialLabel: "Firma Material",
    openingObsLabel: "Observación Inicial",
    chaptersStripLabel: "Contenidos del Dossier (9 Capítulos)",
    execEyebrow: "Capa 02 · Resumen Ejecutivo en 60 Segundos",
    execHeading: "Señal de un Vistazo",
    dominantSignalLabel: "Señal Dominante",
    primaryTensionLabel: "Tensión Principal",
    facetBalanceLabel: "Distribución de 30 Facetas",
    highShort: "Altas",
    balancedShort: "Centrales",
    lowShort: "Bajas",
    hiddenCostsEyebrow: "Capa 04 · Capítulo 04 · Intercambios de Rasgo",
    hiddenCostsHeading: "El Coste de tus Fortalezas",
    hiddenCostsSub:
      "Cada fortaleza conlleva un intercambio según el contexto. Alterna cada escultura para observar cómo varía la misma tendencia bajo exigencia.",
    tabStrength: "Fortaleza",
    tabOverextended: "En Exceso",
    tabWatch: "Qué Observar",
    finnEyebrow: "Capítulo 05 · Reflexión Colaborativa",
    finnHeading: "Puntos Ciegos e Hipótesis Abiertas",
    finnSub:
      "Ordenado desde anclas reconocibles hasta preguntas abiertas verificables, nunca veredictos absolutos.",
    level1Label: "Nivel 1 · Anclas Reconocibles",
    level2Label: "Nivel 2 · Preguntas para Comprobar",
    manualEyebrow: "Capa 05 · Manual Operativo Personal",
    pressureHeading: "Capítulo 06 · Bajo Presión",
    adaptiveLabel: "Respuesta Adaptativa",
    stretchLabel: "Señales de Sobrecarga",
    recoveryLabel: "Pauta de Recuperación",
    relationshipsHeading: "Capítulo 07 · Relaciones y Conflicto",
    motivationsHeading: "Capítulo 08 · Arquitectura Motivacional",
    modularBadge: "Vista Modular · Instrumento Independiente Pendiente",
    assessedBadge: "Evaluado Directamente",
    derivedBadge: "Síntesis Derivada",
    developmentHeading: "Capítulo 09 · Plan de Desarrollo Personal",
    developmentSub:
      "Experimentos conductuales de 7 días emparejados a obstáculos concretos y enlazados a evidencia medida: voluntarios, reversibles y observables.",
    obstacleLabel: "Obstáculo abordado",
    triggerLabel: "Señal disparadora",
    freshStartLabel: "Inicio recomendado",
    derivedAssetNote: "Gradación óptica temporal pendiente de NB3 dedicado",
    reusedAssetNote: "Lámina NB3 de archivo Psypher provisional",
  },
} as const;
