/**
 * Structured Evidence References & 6-Field Behavioral Experiment Library
 *
 * Every experiment specifies:
 * 1. Relevant assessment evidence (`EvidenceReference[]`)
 * 2. A concrete activity
 * 3. A realistic time commitment
 * 4. An observable outcome
 * 5. A reflection question
 * 6. When the experiment may be unsuitable
 */

export interface EvidenceReference {
  instrumentId: "bfi2s-dtdd-aas-54-v1" | "ipip-neo-120-v1";
  domain: string;
  facet?: string;
  score: number | null;
  scale: "0-100_linear_non_normative";
  ruleId: string;
  provenance:
    | "directly_assessed"
    | "derived_interpretation"
    | "illustrative_model"
    | "insufficient_information";
  locale: "en" | "es";
  reportVersion: string;
  uncertaintyNote: string;
}

export interface StructuredExperiment {
  id: string;
  title: string;
  domainTags: string[];
  evidence: EvidenceReference[];
  obstacleMatched?: string;
  triggerCue?: string;
  freshStartAnchor?: string;
  selectionRationale?: string;
  activity: string;
  timeCommitment: string;
  observableOutcome: string;
  reflectionQuestion: string;
  whenUnsuitable: string;
}

interface MilkmanMeta {
  en: {
    obstacleMatched: string;
    triggerCue: string;
    freshStartAnchor: string;
  };
  es: {
    obstacleMatched: string;
    triggerCue: string;
    freshStartAnchor: string;
  };
}

const MILKMAN_META: Record<string, MilkmanMeta> = {
  exp_one_artifact_cap: {
    en: { obstacleMatched: "Novelty Drift & Split Focus", triggerCue: "When a compelling new side idea surfaces mid-week, log it in a parking-lot note instead of opening a new tab.", freshStartAnchor: "Start Monday morning at the opening of your weekly plan." },
    es: { obstacleMatched: "Dispersión por Novedad", triggerCue: "Cuando aparezca una idea nueva a mitad de semana, anótala en una lista de espera sin abrir otro frente.", freshStartAnchor: "Inicia el lunes por la mañana al abrir tu plan semanal." },
  },
  exp_unfamiliar_method_30m: {
    en: { obstacleMatched: "Routine Inertia", triggerCue: "When a recurring low-risk task enters your calendar, commit the first 30 minutes to the unfamiliar approach.", freshStartAnchor: "Start at the beginning of a new work block." },
    es: { obstacleMatched: "Inercia de Rutina", triggerCue: "Cuando entre una tarea recurrente de bajo riesgo, dedica los primeros 30 minutos al método nuevo.", freshStartAnchor: "Inicia al comienzo de un bloque nuevo de trabajo." },
  },
  exp_written_cooldown_15m: {
    en: { obstacleMatched: "Impulsivity Under Friction", triggerCue: "When a message sparks frustration or urgency, move the draft to a private note and set a 15-minute timer before replying.", freshStartAnchor: "Start immediately on your next high-friction thread." },
    es: { obstacleMatched: "Impulsividad ante Fricción", triggerCue: "Cuando un mensaje genere tensión o urgencia, pásalo a una nota privada y espera 15 minutos antes de responder.", freshStartAnchor: "Inicia en tu próximo intercambio tenso." },
  },
  exp_reversible_timebox: {
    en: { obstacleMatched: "Procrastination via Over-Refining", triggerCue: "When you catch yourself starting a second polish pass on a task, tag it reversible or irreversible first.", freshStartAnchor: "Start at the opening of tomorrow's first planning block." },
    es: { obstacleMatched: "Procrastinación por Sobre-Revisión", triggerCue: "Cuando te sorprendas iniciando una segunda revisión, clasifica primero si la decisión es reversible o crítica.", freshStartAnchor: "Inicia al abrir tu primer bloque de planificación de mañana." },
  },
  exp_warmth_boundary_draft: {
    en: { obstacleMatched: "Over-Accommodation & Norms", triggerCue: "When a non-urgent request arrives during a focus day, paste your two-line scope-or-window script before saying yes.", freshStartAnchor: "Start on Monday with your first incoming request." },
    es: { obstacleMatched: "Sobre-Acomodación y Normas", triggerCue: "Cuando llegue una solicitud no urgente en un día de foco, usa tu guion breve de plazo o alcance antes de aceptar.", freshStartAnchor: "Inicia el lunes ante la primera solicitud entrante." },
  },
  exp_paraphrase_before_objection: {
    en: { obstacleMatched: "Speed-Induced Friction", triggerCue: "When you disagree in a live meeting, pause to restate the other person's key constraint in one sentence before replying.", freshStartAnchor: "Start in your next collaborative review meeting." },
    es: { obstacleMatched: "Fricción por Velocidad", triggerCue: "Cuando disientas en una reunión, resume la restricción clave del otro en una frase antes de tu réplica.", freshStartAnchor: "Inicia en tu próxima reunión de revisión." },
  },
  exp_quiet_voice_prompt: {
    en: { obstacleMatched: "Momentum Bias in Groups", triggerCue: "When a meeting approaches a quick decision with only two voices heard, invite one quieter perspective before closing.", freshStartAnchor: "Start at your next group sync." },
    es: { obstacleMatched: "Sesgo de Impulso Grupal", triggerCue: "Cuando una reunión se acerque a una decisión rápida con pocas voces, invita una perspectiva reservada antes de cerrar.", freshStartAnchor: "Inicia en tu próxima sincronización de equipo." },
  },
  exp_warmth_direct_ask: {
    en: { obstacleMatched: "Ambiguous Close After Rapport", triggerCue: "When a warm conversation wraps with 3 minutes left, ask explicitly who owns the next step and by when.", freshStartAnchor: "Start with your next 1:1 check-in." },
    es: { obstacleMatched: "Cierre Ambiguo tras Buena Sintonía", triggerCue: "Cuando falten 3 minutos para cerrar una charla cordial, confirma responsable y plazo explícitos.", freshStartAnchor: "Inicia en tu próxima reunión individual." },
  },
  exp_delegate_single_checkpoint: {
    en: { obstacleMatched: "Difficulty Letting Go", triggerCue: "When you feel the urge to take over a delegated task, write down one mid-point checkpoint instead of editing directly.", freshStartAnchor: "Start at the kickoff of a new weekly deliverable." },
    es: { obstacleMatched: "Dificultad para Delegar", triggerCue: "Cuando sientas impulso de retomar una tarea delegada, fija un único punto de control intermedio en vez de editar.", freshStartAnchor: "Inicia al arrancar el próximo entregable semanal." },
  },
  exp_reply_window_agreement: {
    en: { obstacleMatched: "Forgetfulness & Reactive Drift", triggerCue: "When opening your inbox at start of day, state your reply window once rather than checking continuously.", freshStartAnchor: "Start on Monday morning before reading chat." },
    es: { obstacleMatched: "Olvido y Deriva Reactiva", triggerCue: "Al abrir el correo al iniciar el día, comunica tu ventana de respuesta en lugar de revisar de forma continua.", freshStartAnchor: "Inicia el lunes por la mañana antes de abrir el chat." },
  },
  exp_transparent_tradeoff: {
    en: { obstacleMatched: "Hidden Expectations", triggerCue: "When accepting a new priority, immediately name which lower-priority item shifts back.", freshStartAnchor: "Start at your next scope negotiation." },
    es: { obstacleMatched: "Expectativas Implícitas", triggerCue: "Al aceptar una prioridad nueva, nombra de inmediato qué tarea de menor impacto se desplaza.", freshStartAnchor: "Inicia en tu próxima negociación de alcance." },
  },
  exp_midweek_written_note: {
    en: { obstacleMatched: "Cue Drift & Silent Dissent", triggerCue: "When Wednesday afternoon arrives, send a three-line written status note surfacing one open question.", freshStartAnchor: "Start this Wednesday at 15:00 local time." },
    es: { obstacleMatched: "Deriva y Objeciones Silenciosas", triggerCue: "Al llegar la tarde del miércoles, envía una nota escrita de tres líneas con una pregunta abierta.", freshStartAnchor: "Inicia este miércoles a mitad de jornada." },
  },
  exp_assumption_stress_test: {
    en: { obstacleMatched: "Confirmation Inertia", triggerCue: "When a plan looks finished, write one sentence describing the most plausible reason it could stall.", freshStartAnchor: "Start before approving your next draft plan." },
    es: { obstacleMatched: "Inercia de Confirmación", triggerCue: "Cuando un plan parezca terminado, escribe una frase sobre la razón más plausible de bloqueo.", freshStartAnchor: "Inicia antes de aprobar tu próximo borrador." },
  },
  exp_decision_rationale_doc: {
    en: { obstacleMatched: "Memory Drift Under Pressure", triggerCue: "When closing a meaningful decision, spend 3 minutes logging the option chosen and the key trade-off accepted.", freshStartAnchor: "Start on your next non-trivial decision this week." },
    es: { obstacleMatched: "Olvido bajo Presión", triggerCue: "Al cerrar una decisión relevante, dedica 3 minutos a anotar la opción elegida y el intercambio aceptado.", freshStartAnchor: "Inicia en tu próxima decisión clave esta semana." },
  },
  exp_energy_audit_2x2: {
    en: { obstacleMatched: "Unnoticed Fatigue Accumulation", triggerCue: "When Friday afternoon wraps, tag your top 5 blocks as draining or energizing in 5 minutes.", freshStartAnchor: "Start at the close of this work week." },
    es: { obstacleMatched: "Acumulación de Fatiga Invisible", triggerCue: "Al cerrar el viernes, clasifica tus 5 bloques principales como energizantes o desgastantes en 5 minutos.", freshStartAnchor: "Inicia al cierre de esta semana laboral." },
  },
  exp_low_stakes_exposure: {
    en: { obstacleMatched: "Scrutiny Hesitation", triggerCue: "When a draft hits ~80% clarity, share it with one trusted peer labeled as a rough hypothesis.", freshStartAnchor: "Start on Tuesday with one in-progress note." },
    es: { obstacleMatched: "Vacilación ante Escrutinio", triggerCue: "Cuando un borrador alcance ~80% de claridad, compártelo con un par de confianza como hipótesis inicial.", freshStartAnchor: "Inicia el martes con una nota en curso." },
  },
  exp_impulse_buffer_24h: {
    en: { obstacleMatched: "Immediate-Reward Pull", triggerCue: "When an unplanned high-cost or high-scope commitment tempts you, place a 24-hour hold before confirming.", freshStartAnchor: "Start on the very next unplanned commitment." },
    es: { obstacleMatched: "Atracción por Recompensa Inmediata", triggerCue: "Cuando te tiente un compromiso costoso o amplio no planificado, activa una espera de 24 horas antes de confirmar.", freshStartAnchor: "Inicia ante el próximo compromiso fuera de plan." },
  },
  exp_emotion_granularity_log: {
    en: { obstacleMatched: "Blurred Stress Labels", triggerCue: "When you notice vague stress, pause for 60 seconds to pick one precise word (e.g., rushed, uncertain, overlooked).", freshStartAnchor: "Start during your next tense transition today." },
    es: { obstacleMatched: "Etiquetas Difusas de Estrés", triggerCue: "Cuando notes tensión vaga, detente 60 segundos para elegir una palabra precisa (ej. prisa, duda, saturación).", freshStartAnchor: "Inicia en tu próxima transición tensa de hoy." },
  },
  exp_micro_solo_brief: {
    en: { obstacleMatched: "Meeting Overload Friction", triggerCue: "When a quick sync could be solved asynchronously, send a structured 4-line brief instead of booking 30 minutes.", freshStartAnchor: "Start on the next tentative calendar invite." },
    es: { obstacleMatched: "Fricción por Exceso de Reuniones", triggerCue: "Cuando una reunión breve pueda resolverse por escrito, envía una nota de 4 líneas antes de agendar.", freshStartAnchor: "Inicia ante la próxima invitación tentativa." },
  },
  exp_credit_attribution: {
    en: { obstacleMatched: "Under-Signaled Team Context", triggerCue: "When presenting a shared milestone, open with one sentence naming the specific collaborator input behind it.", freshStartAnchor: "Start in your next team summary." },
    es: { obstacleMatched: "Contexto de Equipo Poco Visible", triggerCue: "Al presentar un hito compartido, inicia nombrando el aporte concreto de quien colaboró.", freshStartAnchor: "Inicia en tu próximo resumen de equipo." },
  },
  exp_trust_small_bet: {
    en: { obstacleMatched: "Excess Caution Habit", triggerCue: "When a low-risk task lands on your desk, hand off one bounded slice with clear completion criteria.", freshStartAnchor: "Start at the opening of next week's sprint." },
    es: { obstacleMatched: "Hábito de Cautela Excesiva", triggerCue: "Cuando llegue una tarea de bajo riesgo, delega una parte acotada con criterio claro de cierre.", freshStartAnchor: "Inicia al comenzar el próximo ciclo semanal." },
  },
  exp_aesthetic_reset: {
    en: { obstacleMatched: "Environmental Friction", triggerCue: "When starting a 60-minute deep block, adjust one sensory variable (light, clutter, or silence) before opening your doc.", freshStartAnchor: "Start before your next deep-work session." },
    es: { obstacleMatched: "Fricción Ambiental", triggerCue: "Antes de un bloque profundo de 60 minutos, ajusta una variable sensorial (luz, orden o silencio).", freshStartAnchor: "Inicia antes de tu próxima sesión profunda." },
  },
  exp_rule_question_audit: {
    en: { obstacleMatched: "Legacy Process Inertia", triggerCue: "When a weekly step feels pointless, flag it with a single question: 'Would we invent this today?'", freshStartAnchor: "Start during your next end-of-week review." },
    es: { obstacleMatched: "Inercia de Procesos Antiguos", triggerCue: "Cuando un paso semanal parezca innecesario, márcalo con: '¿Lo crearíamos así hoy?'", freshStartAnchor: "Inicia en tu próxima revisión de cierre semanal." },
  },
  exp_values_alignment_check: {
    en: { obstacleMatched: "Schedule vs. Priority Drift", triggerCue: "When Sunday or Monday planning begins, compare your top 3 priorities against actual calendar hours.", freshStartAnchor: "Start at the opening of a fresh calendar week." },
    es: { obstacleMatched: "Deriva entre Agenda y Prioridades", triggerCue: "Al abrir la planificación del lunes, compara tus 3 prioridades con las horas reales de tu calendario.", freshStartAnchor: "Inicia al abrir una nueva semana de calendario." },
  },
  exp_lightweight_admin_anchor: {
    en: { obstacleMatched: "Friction on Routine Maintenance", triggerCue: "When a high-drive sprint ends Friday afternoon, set a ten-minute timer solely to clear one small admin loop before logging off.", freshStartAnchor: "Start this Friday at the end of your work block." },
    es: { obstacleMatched: "Fricción ante Mantenimiento Rutinario", triggerCue: "Cuando cierre un tramo intenso el viernes por la tarde, dedica diez minutos solo a cerrar un pendiente administrativo.", freshStartAnchor: "Inicia este viernes al cerrar tu jornada." },
  },
  exp_stretch_target_experiment: {
    en: { obstacleMatched: "System Inertia vs. Goal Renewal", triggerCue: "When reviewing a well-run weekly checklist, mark one maintained habit and ask whether it moves a current priority forward.", freshStartAnchor: "Start at Monday morning planning." },
    es: { obstacleMatched: "Inercia de Sistema vs. Meta Nueva", triggerCue: "Al revisar tu lista semanal ordenada, señala una rutina impecable y pregunta si empuja una prioridad actual.", freshStartAnchor: "Inicia al abrir la planificación del lunes." },
  },
  exp_care_with_clear_boundary: {
    en: { obstacleMatched: "Directness Without Intent Signal", triggerCue: "When you disagree with a plan you genuinely want to succeed, open with one sentence naming the shared goal before naming the flaw.", freshStartAnchor: "Start on your next review conversation." },
    es: { obstacleMatched: "Franqueza sin Señal de Intención", triggerCue: "Cuando disientas de un plan que te importa, abre con una frase nombrando el objetivo compartido antes del ajuste.", freshStartAnchor: "Inicia en tu próxima conversación de revisión." },
  },
  exp_flat_profile_context_log: {
    en: { obstacleMatched: "Ambiguous Situational Default", triggerCue: "When switching between contrasting tasks this week, jot down one word noting whether the situation asked for speed, structure, or listening.", freshStartAnchor: "Start on Monday with your first key meeting." },
    es: { obstacleMatched: "Contexto sin Hábito Dominante", triggerCue: "Al cambiar entre tareas distintas esta semana, anota en una palabra si la situación pidió ritmo, estructura o escucha.", freshStartAnchor: "Inicia el lunes en tu primera reunión clave." },
  },
};

interface ExperimentTemplate {
  id: string;
  domainTags: string[];
  en: {
    title: string;
    activity: string;
    timeCommitment: string;
    observableOutcome: string;
    reflectionQuestion: string;
    whenUnsuitable: string;
  };
  es: {
    title: string;
    activity: string;
    timeCommitment: string;
    observableOutcome: string;
    reflectionQuestion: string;
    whenUnsuitable: string;
  };
}

export const EXPERIMENT_LIBRARY: ExperimentTemplate[] = [
  {
    id: "exp_one_artifact_cap",
    domainTags: ["OPENNESS", "CONSCIENTIOUSNESS", "O1", "C5"],
    en: {
      title: "Two-Track Idea Cap",
      activity: "Freeze all new side initiatives for seven days and ship one concrete, shareable milestone on an existing project before opening another idea.",
      timeCommitment: "10 minutes daily review + existing work blocks",
      observableOutcome: "One completed deliverable logged and zero unscheduled parallel projects started.",
      reflectionQuestion: "Which new idea felt most tempting to start mid-week, and what friction on the current project appeared right before that urge?",
      whenUnsuitable: "Not suitable during genuine discovery sprints where exploring 10+ rapid prototypes is the explicit mandate.",
    },
    es: {
      title: "Límite de Dos Proyectos Activos",
      activity: "Congela iniciativas nuevas durante siete días y cierra un hito concreto en un proyecto existente antes de abrir otra idea.",
      timeCommitment: "10 minutos de revisión diaria + tus bloques habituales",
      observableOutcome: "Un entregable terminado y cero proyectos paralelos sin planificar.",
      reflectionQuestion: "¿Qué idea nueva te tentó a mitad de semana y qué fricción apareció justo antes en el proyecto actual?",
      whenUnsuitable: "No recomendable durante fases de exploración rápida donde el objetivo explícito es prototipar muchas alternativas.",
    },
  },
  {
    id: "exp_unfamiliar_method_30m",
    domainTags: ["OPENNESS", "O4", "C2"],
    en: {
      title: "30-Minute Unfamiliar Method Trial",
      activity: "Pick one low-risk recurring task and execute it using a workflow, tool, or angle you would normally dismiss as unproven.",
      timeCommitment: "30 minutes once this week",
      observableOutcome: "One brief note listing one element worth keeping and one element that genuinely failed.",
      reflectionQuestion: "Did your initial skepticism come from real risk or simply unfamiliarity?",
      whenUnsuitable: "Avoid on compliance-critical, irreversible, or customer-facing production workflows.",
    },
    es: {
      title: "Prueba de 30 Minutos con Método Nuevo",
      activity: "Elige una tarea recurrente de bajo riesgo y resuélvela con un flujo o enfoque que normalmente descartarías.",
      timeCommitment: "30 minutos una vez esta semana",
      observableOutcome: "Una nota breve con un elemento útil y otro que no funcionó.",
      reflectionQuestion: "¿Tu escepticismo inicial nació de un riesgo real o simplemente de la falta de familiaridad?",
      whenUnsuitable: "Evitar en procesos regulatorios, irreversibles o de producción crítica.",
    },
  },
  {
    id: "exp_written_cooldown_15m",
    domainTags: ["NEUROTICISM", "N1", "N2", "N6"],
    en: {
      title: "15-Minute Written Cool-Down",
      activity: "When a message triggers frustration or urgency, draft your full response in a private note, wait 15 minutes, then rewrite it in two neutral sentences.",
      timeCommitment: "15-minute delay, 2–3 times this week",
      observableOutcome: "At least two tense exchanges answered with calmer, shorter, question-led wording.",
      reflectionQuestion: "What changed between your draft and the final message — and how did the other person respond?",
      whenUnsuitable: "Skip during genuine time-critical safety or operational emergencies requiring immediate escalation.",
    },
    es: {
      title: "Pausa Escrita de 15 Minutos",
      activity: "Cuando un mensaje dispare tensión o urgencia, escribe tu respuesta en una nota privada, espera 15 minutos y reescríbela en dos frases neutras.",
      timeCommitment: "Pausa de 15 minutos, 2–3 veces esta semana",
      observableOutcome: "Al menos dos intercambios tensos respondidos con un tono más sereno y preciso.",
      reflectionQuestion: "¿Qué cambió entre tu borrador y el mensaje enviado, y cómo reaccionó la otra persona?",
      whenUnsuitable: "Omitir en emergencias reales de seguridad u operación que exigen acción inmediata.",
    },
  },
  {
    id: "exp_reversible_timebox",
    domainTags: ["CONSCIENTIOUSNESS", "NEUROTICISM", "C6", "N1"],
    en: {
      title: "Reversible vs. Critical Decision Sort",
      activity: "Before refining a task, label it 'reversible' or 'irreversible'. Limit reversible decisions to one focused pass with a hard stop timer.",
      timeCommitment: "5 minutes daily at planning start",
      observableOutcome: "Three reversible tasks closed on the first pass without extra revision cycles.",
      reflectionQuestion: "Which task did you want to double-check out of habit rather than actual downside risk?",
      whenUnsuitable: "Do not apply single-pass time-boxing to legal contracts, financial commitments, or safety reviews.",
    },
    es: {
      title: "Clasificación Reversible vs. Crítico",
      activity: "Antes de pulir una tarea, etiquétala como reversible o irreversible. Cierra las reversibles en una sola pasada con temporizador.",
      timeCommitment: "5 minutos al inicio del día",
      observableOutcome: "Tres tareas reversibles cerradas sin ciclos extras de revisión.",
      reflectionQuestion: "¿Qué tarea quisiste revisar de nuevo por costumbre más que por riesgo real?",
      whenUnsuitable: "No aplicar a contratos legales, compromisos financieros ni revisiones de seguridad.",
    },
  },
  {
    id: "exp_warmth_boundary_draft",
    domainTags: ["AGREEABLENESS", "A3", "A4", "E1"],
    en: {
      title: "Kind Boundary Rehearsal",
      activity: "Before saying yes to a non-urgent request, write a concise two-line response offering either a later window or a smaller scope.",
      timeCommitment: "5 minutes per incoming request",
      observableOutcome: "One protected focus block saved without apologetic over-explaining.",
      reflectionQuestion: "Did the requester accept the trade-off more smoothly than you predicted?",
      whenUnsuitable: "Not suited for urgent crises affecting a close dependent or core team responsibility.",
    },
    es: {
      title: "Ensayo de Límite Amable",
      activity: "Antes de aceptar una solicitud no urgente, redacta una respuesta breve de dos líneas proponiendo otro plazo o un alcance menor.",
      timeCommitment: "5 minutos por solicitud",
      observableOutcome: "Un bloque prioritario protegido sin sobre-justificaciones.",
      reflectionQuestion: "¿La otra persona aceptó el ajuste mejor de lo que anticipabas?",
      whenUnsuitable: "No aplica en urgencias reales que involucren responsabilidades críticas o personas a cargo.",
    },
  },
  {
    id: "exp_paraphrase_before_objection",
    domainTags: ["AGREEABLENESS", "EXTRAVERSION", "A4", "E3"],
    en: {
      title: "Paraphrase Before Counter-Argument",
      activity: "In two disagreements this week, summarize the other person's strongest point in one sentence and get their nod before stating your objection.",
      timeCommitment: "1 minute per discussion",
      observableOutcome: "Both interlocutors confirm you understood their reasoning before debate shifts.",
      reflectionQuestion: "Did summarizing first uncover a constraint you would have talked past?",
      whenUnsuitable: "Avoid slowing down clear boundary violations where immediate refusal is healthier than debate.",
    },
    es: {
      title: "Parafrasear Antes de Objetar",
      activity: "En dos desacuerdos esta semana, resume el argumento más fuerte del otro en una frase y confirma que es fiel antes de exponer tu objeción.",
      timeCommitment: "1 minuto por conversación",
      observableOutcome: "La otra persona confirma que entendiste su punto antes de debatir.",
      reflectionQuestion: "¿El resumen previo reveló una restricción que habrías pasado por alto?",
      whenUnsuitable: "Evitar cuando existen faltas claras de respeto donde un límite inmediato es más adecuado.",
    },
  },
  {
    id: "exp_quiet_voice_prompt",
    domainTags: ["EXTRAVERSION", "E2", "E3", "E4"],
    en: {
      title: "Invite the Quietest Risk View",
      activity: "In your next group call, pause for five full seconds after asking the quietest participant: 'What risk or gap haven't we named yet?'",
      timeCommitment: "2 minutes inside an existing meeting",
      observableOutcome: "One substantive risk or alternative surfaced from someone who had not yet spoken.",
      reflectionQuestion: "How much information usually goes unshared when you fill silence immediately?",
      whenUnsuitable: "Skip in high-speed broadcast announcements or 1-on-1 conversations where silence already exists.",
    },
    es: {
      title: "Invitar la Voz Más Reservada",
      activity: "En tu próxima reunión grupal, haz una pausa de cinco segundos tras preguntar a la persona más callada: '¿Qué riesgo aún no hemos nombrado?'",
      timeCommitment: "2 minutos dentro de una reunión existente",
      observableOutcome: "Al menos un matiz o riesgo nuevo aportado por alguien que no había intervenido.",
      reflectionQuestion: "¿Cuánta información suele perderse cuando llenas el silencio de inmediato?",
      whenUnsuitable: "Innecesario en comunicaciones unidireccionales o charlas individuales tranquilas.",
    },
  },
  {
    id: "exp_warmth_direct_ask",
    domainTags: ["E1", "E2", "E3", "A5"],
    en: {
      title: "Warmth-to-Decision Bridge",
      activity: "After natural rapport in a meeting, explicitly state your preferred option and proposed owner in one crisp closing sentence.",
      timeCommitment: "30 seconds at the end of 3 conversations",
      observableOutcome: "Three conversations end with an explicit owner and next date instead of vague goodwill.",
      reflectionQuestion: "Did stating a clear preference feel risky, or did it actually relieve ambiguity for the room?",
      whenUnsuitable: "Avoid forcing premature decisions during early listening sessions meant purely for gathering context.",
    },
    es: {
      title: "Puente de Calidez a Decisión",
      activity: "Tras generar sintonía natural en una conversación, cierra con una frase clara indicando tu opción preferida y el siguiente paso concreto.",
      timeCommitment: "30 segundos al final de 3 conversaciones",
      observableOutcome: "Tres charlas cerradas con responsable y fecha explícita en lugar de ambigüedad cordial.",
      reflectionQuestion: "¿Expresar tu preferencia se sintió arriesgado o redujo la ambigüedad del grupo?",
      whenUnsuitable: "Evitar forzar cierres prematuros en reuniones diseñadas solo para escuchar y recopilar contexto.",
    },
  },
  {
    id: "exp_delegate_single_checkpoint",
    domainTags: ["ATTACHMENT", "AVOIDANT", "C2", "A1"],
    en: {
      title: "Single-Checkpoint Delegation",
      activity: "Delegate one meaningful task with written done-criteria and exactly one pre-agreed mid-point check-in instead of ad-hoc monitoring.",
      timeCommitment: "15 minutes setup + one 10-minute check-in",
      observableOutcome: "Task delivered with zero unplanned status pings between setup and checkpoint.",
      reflectionQuestion: "At which moment did you feel the urge to step in early, and was it justified by data?",
      whenUnsuitable: "Not suitable when onboarding a brand-new collaborator on an irreversible high-stakes deliverable.",
    },
    es: {
      title: "Delegación con Un Solo Punto de Revisión",
      activity: "Delega una tarea relevante definiendo por escrito el criterio de cierre y un único punto intermedio acordado en lugar de micro-seguimiento.",
      timeCommitment: "15 minutos de definición + 10 minutos de revisión",
      observableOutcome: "Entrega realizada sin interrupciones no planificadas entre el inicio y la revisión.",
      reflectionQuestion: "¿En qué momento sentiste ganas de intervenir antes y qué evidencia tenías?",
      whenUnsuitable: "No aplica al incorporar a alguien completamente nuevo en un entregable irreversible.",
    },
  },
  {
    id: "exp_reply_window_agreement",
    domainTags: ["ATTACHMENT", "ANXIOUS", "N1", "N4"],
    en: {
      title: "Explicit Reply-Window Contract",
      activity: "Before sending one sensitive request, add a calm closing line stating when you will follow up ('No rush — if I haven't heard back by Thursday noon, I'll ping once').",
      timeCommitment: "1 minute when drafting the message",
      observableOutcome: "Zero manual inbox re-checks before the agreed follow-up window arrives.",
      reflectionQuestion: "How did agreeing on a clock window affect your baseline tension while waiting?",
      whenUnsuitable: "Avoid using follow-up deadlines on casual social messages where timers feel overly formal.",
    },
    es: {
      title: "Acuerdo Explícito de Ventana de Respuesta",
      activity: "Al enviar una solicitud sensible, añade un cierre sereno indicando cuándo darás seguimiento si no hay respuesta antes de cierta hora.",
      timeCommitment: "1 minuto al redactar",
      observableOutcome: "Menos revisiones ansiosas del correo antes del plazo acordado.",
      reflectionQuestion: "¿Cómo influyó fijar un plazo claro en tu tensión mientras esperabas?",
      whenUnsuitable: "Evitar en mensajes sociales informales donde un plazo resulte demasiado rígido.",
    },
  },
  {
    id: "exp_transparent_tradeoff",
    domainTags: ["MACHIAVELLIANISM", "A2", "A1"],
    en: {
      title: "State Your Incentive Openly",
      activity: "In one negotiation or alignment discussion, declare both your primary goal and one genuine constraint openly in the first two minutes.",
      timeCommitment: "2 minutes at meeting opening",
      observableOutcome: "Counterpart responds with a concrete priority or constraint of their own.",
      reflectionQuestion: "Where did upfront clarity speed up agreement compared to holding cards back?",
      whenUnsuitable: "Not suitable when legal confidentiality or competitive bidding rules forbid sharing reserve terms.",
    },
    es: {
      title: "Explicitar tu Interés desde el Inicio",
      activity: "En una negociación o alineación, declara abiertamente tu objetivo principal y una restricción real durante los primeros dos minutos.",
      timeCommitment: "2 minutos al abrir la reunión",
      observableOutcome: "La contraparte comparte también una prioridad o restricción concreta.",
      reflectionQuestion: "¿Dónde aceleró el acuerdo ser transparente frente a reservar información?",
      whenUnsuitable: "No aplica cuando normas legales o confidencialidad impiden revelar términos.",
    },
  },
  {
    id: "exp_midweek_written_note",
    domainTags: ["EXTRAVERSION", "E2", "C3"],
    en: {
      title: "Three-Line Mid-Week Status Note",
      activity: "Send one crisp async update every Wednesday covering: (1) shipped, (2) next, (3) one blocker — eliminating the need for an extra status call.",
      timeCommitment: "5 minutes once per week",
      observableOutcome: "Stakeholders stay aligned without adding a synchronous meeting.",
      reflectionQuestion: "Which unspoken assumption became visible simply by writing the status in three lines?",
      whenUnsuitable: "Skip when complex emotional tension requires live voice or face-to-face nuance.",
    },
    es: {
      title: "Nota Escrita de Avance de Tres Líneas",
      activity: "Envía una breve actualización asíncrona a mitad de semana con: (1) hecho, (2) siguiente, (3) bloqueo.",
      timeCommitment: "5 minutos una vez por semana",
      observableOutcome: "Alineación sostenida sin añadir reuniones prescindibles.",
      reflectionQuestion: "¿Qué supuesto implícito salió a la luz al resumir el avance en tres líneas?",
      whenUnsuitable: "Omitir cuando existe tensión emocional compleja que exige conversación directa.",
    },
  },
  {
    id: "exp_assumption_stress_test",
    domainTags: ["OPENNESS", "O5", "C6"],
    en: {
      title: "Falsify One Core Assumption",
      activity: "Write down your single strongest assumption on an active decision and spend 20 minutes searching for the best counter-evidence before committing.",
      timeCommitment: "20 minutes once this week",
      observableOutcome: "One concrete adjustment to your plan or a recorded reason why the assumption survived.",
      reflectionQuestion: "Was it harder to find counter-evidence, or to give it fair weight?",
      whenUnsuitable: "Avoid endless counter-analysis on trivial, reversible everyday choices.",
    },
    es: {
      title: "Poner a Prueba un Supuesto Clave",
      activity: "Anota tu supuesto principal en una decisión activa y dedica 20 minutos a buscar la mejor evidencia en contra antes de comprometerte.",
      timeCommitment: "20 minutos una vez esta semana",
      observableOutcome: "Un ajuste concreto al plan o un motivo claro por el que el supuesto se mantuvo.",
      reflectionQuestion: "¿Fue más difícil encontrar evidencia contraria o darle peso justo?",
      whenUnsuitable: "Evitar en decisiones cotidianas menores y fácilmente reversibles.",
    },
  },
  {
    id: "exp_decision_rationale_doc",
    domainTags: ["DARK_TRIAD", "A2", "C3"],
    en: {
      title: "Open Decision Rationale Note",
      activity: "After making a high-leverage call, publish a short 5-line memo naming the goal, the two options rejected, and the criteria used.",
      timeCommitment: "10 minutes after one major decision",
      observableOutcome: "Fewer follow-up rumors or 'why did we do this?' questions from peers.",
      reflectionQuestion: "Did knowing others would read your criteria sharpen or change your reasoning?",
      whenUnsuitable: "Do not disclose confidential HR, legal, or private personal information in shared notes.",
    },
    es: {
      title: "Nota Abierta de Criterio de Decisión",
      activity: "Tras una decisión relevante, comparte un breve resumen de cinco líneas con el objetivo, dos opciones descartadas y el criterio aplicado.",
      timeCommitment: "10 minutos tras una decisión importante",
      observableOutcome: "Menos malentendidos o dudas posteriores sobre el porqué de la decisión.",
      reflectionQuestion: "¿Explicitar tus criterios para otros modificó o afinó tu razonamiento?",
      whenUnsuitable: "No incluir información confidencial de personas, temas legales ni privacidad.",
    },
  },
  {
    id: "exp_energy_audit_2x2",
    domainTags: ["E4", "E6", "C4"],
    en: {
      title: "Pace & Energy Block Audit",
      activity: "At the end of three workdays, mark each 2-hour block as 'energizing', 'neutral', or 'draining' and cut one avoidable low-value block next week.",
      timeCommitment: "3 minutes/day for 3 days",
      observableOutcome: "One recurring draining commitment renegotiated, batched, or dropped.",
      reflectionQuestion: "What pattern distinguishes high-activity momentum from frantic busyness in your week?",
      whenUnsuitable: "Not useful during an atypical travel week or acute one-off launch crunch.",
    },
    es: {
      title: "Auditoría de Ritmo y Energía",
      activity: "Durante tres días, marca cada bloque de 2 horas como energizante, neutro o agotador y renegocia uno evitable la próxima semana.",
      timeCommitment: "3 minutos diarios durante 3 días",
      observableOutcome: "Un compromiso desgastante reducido, agrupado o eliminado.",
      reflectionQuestion: "¿Qué diferencia tu actividad productiva del simple exceso de movimiento?",
      whenUnsuitable: "Poco representativo durante una semana atípica de viaje o lanzamiento puntual.",
    },
  },
  {
    id: "exp_low_stakes_exposure",
    domainTags: ["N4", "E1", "E2"],
    en: {
      title: "Low-Stakes Unscripted Check-In",
      activity: "Initiate one brief, unscripted 3-minute check-in with an acquaintance or colleague without rehearsing every line in advance.",
      timeCommitment: "5 minutes once this week",
      observableOutcome: "One conversation started naturally and completed without over-monitoring afterward.",
      reflectionQuestion: "How closely did reality match the worst-case awkwardness you imagined beforehand?",
      whenUnsuitable: "Avoid combining with high-stakes evaluative interviews or public negotiations.",
    },
    es: {
      title: "Saludo Espontáneo de Bajo Riesgo",
      activity: "Inicia una breve charla de 3 minutos con un colega o conocido sin ensayar cada frase previamente.",
      timeCommitment: "5 minutos una vez esta semana",
      observableOutcome: "Una conversación iniciada con naturalidad sin exceso de autocrítica posterior.",
      reflectionQuestion: "¿Qué tanto coincidió la realidad con la incomodidad que imaginabas antes?",
      whenUnsuitable: "Evitar mezclarlo con entrevistas evaluativas o negociaciones de alto impacto.",
    },
  },
  {
    id: "exp_impulse_buffer_24h",
    domainTags: ["N5", "C6", "E5"],
    en: {
      title: "24-Hour Optional Commitment Buffer",
      activity: "Wait 24 hours before purchasing any non-essential item over your personal comfort threshold or agreeing to an unplanned side commitment.",
      timeCommitment: "Passive 24-hour hold (1 minute to log)",
      observableOutcome: "At least one impulse commitment declined or consciously re-affirmed next day.",
      reflectionQuestion: "After 24 hours, which urges vanished completely and which still mattered?",
      whenUnsuitable: "Do not delay necessary healthcare, safety, or genuinely expiring core opportunities.",
    },
    es: {
      title: "Búfer de 24 Horas para Compromisos Opcionales",
      activity: "Espera 24 horas antes de realizar una compra no esencial relevante o aceptar un compromiso lateral improvisado.",
      timeCommitment: "Pausa pasiva de 24 horas (1 minuto para anotar)",
      observableOutcome: "Al menos un impulso descartado o confirmado de forma consciente al día siguiente.",
      reflectionQuestion: "Tras 24 horas, ¿qué impulsos desaparecieron y cuáles siguieron teniendo sentido?",
      whenUnsuitable: "No retrasar decisiones necesarias de salud, seguridad ni oportunidades críticas reales.",
    },
  },
  {
    id: "exp_emotion_granularity_log",
    domainTags: ["O3", "N3", "A6"],
    en: {
      title: "Two-Word Signal Check",
      activity: "Once a day for five days, name the exact feeling you noticed (e.g., 'skeptical + tired' instead of 'stressed') and note what triggered it.",
      timeCommitment: "2 minutes/day for 5 days",
      observableOutcome: "Five concrete entries differentiating physical fatigue, ambiguity, and interpersonal friction.",
      reflectionQuestion: "Did naming the trigger precisely change which next step felt obvious?",
      whenUnsuitable: "If logging increases rumination or distress, stop and discuss patterns with a qualified professional.",
    },
    es: {
      title: "Chequeo de Precisión Emocional en Dos Palabras",
      activity: "Una vez al día durante cinco días, nombra con exactitud lo que sentiste (p. ej., 'cansado + escéptico' en vez de 'estresado') y su detonante.",
      timeCommitment: "2 minutos al día durante 5 días",
      observableOutcome: "Cinco registros que distinguen fatiga, ambigüedad y fricción interpersonal.",
      reflectionQuestion: "¿Nombrar con precisión el detonante cambió el siguiente paso que viste claro?",
      whenUnsuitable: "Si registrar aumenta la rumiación o el malestar, detente y busca apoyo profesional si lo necesitas.",
    },
  },
  {
    id: "exp_micro_solo_brief",
    domainTags: ["EXTRAVERSION", "E3", "O5"],
    en: {
      title: "Solo Written Brief Before Live Debate",
      activity: "Spend 20 minutes writing your own one-page view BEFORE reading colleagues' opinions or joining a brainstorming session.",
      timeCommitment: "20 minutes before one key meeting",
      observableOutcome: "One independent idea preserved that might otherwise have blended into group consensus.",
      reflectionQuestion: "Which point in your solo brief changed or held firm once live discussion started?",
      whenUnsuitable: "Skip on rapid troubleshooting calls where live shared root-cause triage is required first.",
    },
    es: {
      title: "Resumen Individual Antes del Debate",
      activity: "Dedica 20 minutos a redactar tu postura en una página ANTES de leer opiniones ajenas o entrar a la lluvia de ideas.",
      timeCommitment: "20 minutos antes de una reunión clave",
      observableOutcome: "Una propuesta independiente preservada frente al consenso rápido.",
      reflectionQuestion: "¿Qué punto de tu texto cambió o se fortaleció durante la discusión en vivo?",
      whenUnsuitable: "Omitir en incidencias urgentes que requieren diagnóstico en tiempo real.",
    },
  },
  {
    id: "exp_credit_attribution",
    domainTags: ["NARCISSISM", "A5", "E1"],
    en: {
      title: "Specific Credit Spotlight",
      activity: "In your next team update or post-mortem, name one specific decision or contribution made by someone else and explain why it mattered.",
      timeCommitment: "2 minutes inside an existing review",
      observableOutcome: "One concrete acknowledgment delivered publicly or in a shared written record.",
      reflectionQuestion: "How did sharing the spotlight affect collaboration energy in the next exchange?",
      whenUnsuitable: "Avoid generic praise that feels insincere; cite only verifiable contributions.",
    },
    es: {
      title: "Reconocimiento Específico de Mérito",
      activity: "En tu próxima revisión o cierre, menciona un aporte concreto de otra persona y explica exactamente por qué fue decisivo.",
      timeCommitment: "2 minutos dentro de una revisión existente",
      observableOutcome: "Un reconocimiento concreto y verificable compartido con el grupo.",
      reflectionQuestion: "¿Cómo influyó compartir el protagonismo en la colaboración posterior?",
      whenUnsuitable: "Evitar elogios vagos o poco sinceros; citar solo aportes verificables.",
    },
  },
  {
    id: "exp_trust_small_bet",
    domainTags: ["A1", "ATTACHMENT", "AVOIDANT"],
    en: {
      title: "Low-Risk Trust Verification",
      activity: "Extend one small, reversible promise or piece of autonomy to a peer and observe their actual follow-through without pre-judging.",
      timeCommitment: "10 minutes setup, observe over 5 days",
      observableOutcome: "Evidence-based data point updating your mental model of that colleague's reliability.",
      reflectionQuestion: "Did your actual observation match the caution level you expected?",
      whenUnsuitable: "Do not test trust with sensitive financial, legal, or security-critical access.",
    },
    es: {
      title: "Prueba Pequeña de Confianza Reversible",
      activity: "Cede un pequeño margen de autonomía reversible a un compañero y observa su cumplimiento real sin prejuicios.",
      timeCommitment: "10 minutos de ajuste, observar 5 días",
      observableOutcome: "Evidencia concreta para calibrar tu percepción de fiabilidad.",
      reflectionQuestion: "¿Tu observación real coincidió con el nivel de cautela que anticipabas?",
      whenUnsuitable: "No probar confianza con accesos financieros, legales ni de seguridad crítica.",
    },
  },
  {
    id: "exp_aesthetic_reset",
    domainTags: ["O2", "O1", "C2"],
    en: {
      title: "Sensory & Environment Reset",
      activity: "Change one sensory variable in your workspace (lighting, clutter, or quiet background audio) before a deep-thinking block and track focus duration.",
      timeCommitment: "10 minutes setup before one work block",
      observableOutcome: "One 60-minute uninterrupted session with subjective focus rated 1–5.",
      reflectionQuestion: "How strongly does physical environment nudge your analytical patience?",
      whenUnsuitable: "Avoid endlessly rearranging your desk as a substitute for starting the task.",
    },
    es: {
      title: "Ajuste Sensorial del Entorno",
      activity: "Cambia una variable de tu espacio (luz, orden visual o silencio) antes de un bloque profundo y registra tu tiempo de concentración.",
      timeCommitment: "10 minutos antes de un bloque de trabajo",
      observableOutcome: "Una sesión continua de 60 minutos con foco calificado del 1 al 5.",
      reflectionQuestion: "¿Cuánto influye tu entorno físico en tu paciencia analítica?",
      whenUnsuitable: "Evitar reorganizar indefinidamente el escritorio como forma de posponer el inicio.",
    },
  },
  {
    id: "exp_rule_question_audit",
    domainTags: ["O6", "C3", "A4"],
    en: {
      title: "Keep-or-Retire Policy Check",
      activity: "Pick one legacy habit or rule in your routine and ask: 'If we started fresh today, would we keep this, modify it, or retire it?'",
      timeCommitment: "15 minutes once this week",
      observableOutcome: "One written rationale confirming a useful rule or retiring an outdated step.",
      reflectionQuestion: "Do you default toward preserving conventions or replacing them before testing?",
      whenUnsuitable: "Never unilaterally drop shared safety, regulatory, or team-agreed safeguards.",
    },
    es: {
      title: "Revisión Conservar o Retirar una Norma",
      activity: "Elige una regla o hábito antiguo de tu rutina y pregúntate: 'Si empezáramos hoy desde cero, ¿lo mantendríamos o lo retiraríamos?'",
      timeCommitment: "15 minutos una vez esta semana",
      observableOutcome: "Una decisión razonada manteniendo un paso útil o eliminando uno obsoleto.",
      reflectionQuestion: "¿Tiendes a preservar convenciones o a reemplazarlas antes de probar?",
      whenUnsuitable: "Nunca eliminar de forma unilateral controles de seguridad o requisitos regulatorios.",
    },
  },
  {
    id: "exp_values_alignment_check",
    domainTags: ["C4", "C3", "O1"],
    en: {
      title: "Calendar vs. Priority Reality Check",
      activity: "Compare your top three stated goals for the month against the actual hours scheduled on your calendar this past week.",
      timeCommitment: "15 minutes once this week",
      observableOutcome: "One misaligned recurring hour moved toward your stated #1 priority.",
      reflectionQuestion: "Which commitment received prime-time hours mostly out of inertia or obligation?",
      whenUnsuitable: "Skip when unavoidable caregiving or short-term emergencies dominate the week.",
    },
    es: {
      title: "Contraste Calendario vs. Prioridades",
      activity: "Compara tus tres metas principales del mes con las horas reales que ocupó tu calendario la semana pasada.",
      timeCommitment: "15 minutos una vez esta semana",
      observableOutcome: "Al menos un bloque recurrente reasignado hacia tu prioridad número uno.",
      reflectionQuestion: "¿Qué compromiso se llevó tus mejores horas solo por inercia?",
      whenUnsuitable: "Omitir en semanas dominadas por emergencias inevitables o cuidados urgentes.",
    },
  },
  {
    id: "exp_lightweight_admin_anchor",
    domainTags: ["C4", "C2", "C1"],
    en: {
      title: "Ten-Minute Frictionless Admin Reset",
      activity: "Pair one brief, fixed closing ritual onto an ambitious sprint you already enjoy—clearing only the top three loose administrative items so momentum never drags.",
      timeCommitment: "Ten minutes once a week",
      observableOutcome: "Three recurring loose administrative loops closed without building a rigid master checklist.",
      reflectionQuestion: "Which tiny housekeeping task quietly cost the most energy while waiting to be cleared?",
      whenUnsuitable: "Skip if your role already enforces structured automated filing or dedicated administrative support.",
    },
    es: {
      title: "Cierre Administrativo Ligero de Diez Minutos",
      activity: "Asocia un ritual breve a un tramo ambicioso que ya disfrutas: cierra solo los tres pendientes administrativos clave para proteger tu impulso.",
      timeCommitment: "Diez minutos una vez por semana",
      observableOutcome: "Tres pendientes administrativos cerrados sin imponer una lista rígida extensa.",
      reflectionQuestion: "¿Qué tarea menor te quitó más foco en silencio mientras seguía abierta?",
      whenUnsuitable: "Omitir si tu entorno ya cuenta con soporte administrativo o automatización completa.",
    },
  },
  {
    id: "exp_stretch_target_experiment",
    domainTags: ["C2", "C3", "C4"],
    en: {
      title: "One Routine Audit + Modest Stretch Goal",
      activity: "Select one tidy routine you maintain consistently, test pausing one low-value step for seven days, and direct that saved hour toward one concrete stretch outcome.",
      timeCommitment: "Twenty minutes planning plus one reclaimed hour",
      observableOutcome: "One deliberate stretch milestone tested alongside one streamlined routine.",
      reflectionQuestion: "Did maintaining the old step protect real quality or simply feel reassuringly familiar?",
      whenUnsuitable: "Avoid removing mandatory compliance, accounting, or safety checkpoints.",
    },
    es: {
      title: "Revisión de Rutina y Meta Desafiante Acotada",
      activity: "Elige una rutina que mantienes con rigor, pausa un paso de bajo valor durante siete días y dedica esa hora a un objetivo desafiante concreto.",
      timeCommitment: "Veinte minutos de ajuste más una hora recuperada",
      observableOutcome: "Un hito de reto probado junto con una rutina simplificada.",
      reflectionQuestion: "¿Sostener ese paso protegía calidad real o solo brindaba familiaridad?",
      whenUnsuitable: "Evitar retirar controles obligatorios de cumplimiento, finanzas o seguridad.",
    },
  },
  {
    id: "exp_care_with_clear_boundary",
    domainTags: ["A3", "A6", "A4"],
    en: {
      title: "Shared-Goal Opening Before Critique",
      activity: "In two candid feedback moments this week, open with one explicit sentence stating the shared outcome you care about before sharing the direct adjustment.",
      timeCommitment: "One extra sentence in two live conversations",
      observableOutcome: "Direct pushback received with lower defensiveness and faster agreement on next steps.",
      reflectionQuestion: "Did naming your supportive intent soften the accuracy of your point, or sharpen how cleanly it landed?",
      whenUnsuitable: "Skip during urgent operational errors requiring terse factual alerts.",
    },
    es: {
      title: "Intención Compartida antes de la Crítica",
      activity: "En dos conversaciones francas esta semana, abre con una frase breve nombrando el propósito común antes de proponer el ajuste directo.",
      timeCommitment: "Una frase adicional en dos charlas reales",
      observableOutcome: "Crítica directa recibida con menor actitud defensiva y acuerdo más ágil.",
      reflectionQuestion: "¿Nombrar tu cuidado restó precisión al mensaje o ayudó a escucharlo mejor?",
      whenUnsuitable: "Omitir durante incidencias urgentes que requieren alertas breves y directas.",
    },
  },
  {
    id: "exp_flat_profile_context_log",
    domainTags: ["CONSCIENTIOUSNESS", "EXTRAVERSION", "AGREEABLENESS", "OPENNESS", "NEUROTICISM"],
    en: {
      title: "Seven-Day Situational Shift Log",
      activity: "At the close of each workday, note one moment that felt energizing and one that felt draining, tagging the setting rather than judging yourself.",
      timeCommitment: "Three minutes daily",
      observableOutcome: "Seven concrete situational data points clarifying where your balanced tendencies naturally tilt.",
      reflectionQuestion: "Which specific role cues pulled out more structure, warmth, or candor than usual?",
      whenUnsuitable: "Skip if daily journaling feels burdensome; use a single end-of-week note instead.",
    },
    es: {
      title: "Registro de Cambios según Situación",
      activity: "Al cierre de cada día, anota un momento que te energizó y otro que te desgastó describiendo el entorno más que juzgándote.",
      timeCommitment: "Tres minutos diarios",
      observableOutcome: "Siete notas concretas mostrando dónde se inclinan tus hábitos equilibrados.",
      reflectionQuestion: "¿Qué señales del entorno activaron más estructura, cercanía o franqueza?",
      whenUnsuitable: "Omitir si escribir a diario resulta pesado; usa una nota breve al final de la semana.",
    },
  },
];

export function instantiateExperiment(
  templateId: string,
  evidence: EvidenceReference[],
  locale: "en" | "es" = "en",
  selectionRationale?: string
): StructuredExperiment {
  const tpl =
    EXPERIMENT_LIBRARY.find((e) => e.id === templateId) || EXPERIMENT_LIBRARY[0];
  const copy = locale === "es" ? tpl.es : tpl.en;
  const milkman = MILKMAN_META[tpl.id]?.[locale] ?? MILKMAN_META.exp_one_artifact_cap[locale];
  return {
    id: tpl.id,
    title: copy.title,
    domainTags: tpl.domainTags,
    evidence,
    obstacleMatched: milkman.obstacleMatched,
    triggerCue: milkman.triggerCue,
    freshStartAnchor: milkman.freshStartAnchor,
    selectionRationale,
    activity: copy.activity,
    timeCommitment: copy.timeCommitment,
    observableOutcome: copy.observableOutcome,
    reflectionQuestion: copy.reflectionQuestion,
    whenUnsuitable: copy.whenUnsuitable,
  };
}
