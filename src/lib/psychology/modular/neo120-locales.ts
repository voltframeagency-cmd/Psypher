export type Neo120Locale = "en" | "es";

export const NEO120_THRESHOLD_CONVENTIONS = {
  lowMaxInclusive: 35,
  balancedMinInclusive: 36,
  balancedMaxInclusive: 64,
  highMinInclusive: 65,
  basis: "interpretive_raw_scale_convention",
  disclosureEn:
    "Thresholds (Low ≤ 35, Balanced 36–64, High ≥ 65) are transparent interpretive conventions applied to linear 0–100 raw item means — NOT empirical population percentiles, clinical cutoffs, or normative ranks.",
  disclosureEs:
    "Los umbrales (Bajo ≤ 35, Equilibrado 36–64, Alto ≥ 65) son convenciones interpretativas transparentes aplicadas a medias brutas lineales 0–100 — NO son percentiles poblacionales empíricos, cortes clínicos ni rangos normativos.",
} as const;

export const NEO120_LOCALIZATION_STATUS = {
  interfaceTranslated: { en: true, es: true },
  reportContentTranslated: { en: true, es: true },
  instrumentTranslated: { en: "published_primary_source", es: "experimental_unvalidated" },
  nativeEditorialReview: { en: "completed_internal", es: "pending" },
  psychometricTranslationValidation: { en: "primary_source_verified_items_only", es: "pending" },
} as const;

export interface LocalizedFacetCopy {
  label: string;
  high: string;
  balanced: string;
  low: string;
  strengthHigh: string;
  strengthBalanced: string;
  strengthLow: string;
  blindSpotHigh: string;
  blindSpotBalanced: string;
  blindSpotLow: string;
}

export const DOMAIN_LABELS: Record<Neo120Locale, Record<string, string>> = {
  en: {
    NEUROTICISM: "Neuroticism",
    EXTRAVERSION: "Extraversion",
    OPENNESS: "Openness to Experience",
    AGREEABLENESS: "Agreeableness",
    CONSCIENTIOUSNESS: "Conscientiousness",
  },
  es: {
    NEUROTICISM: "Neuroticismo",
    EXTRAVERSION: "Extraversión",
    OPENNESS: "Apertura a la Experiencia",
    AGREEABLENESS: "Amabilidad",
    CONSCIENTIOUSNESS: "Responsabilidad",
  },
};

export const UNCERTAINTY_NOTES: Record<Neo120Locale, string> = {
  en: "Raw linear 0–100 scale transformation from self-report items (non-normative; not a population percentile or clinical score).",
  es: "Transformación lineal 0–100 de ítems de autoinforme (no normativa; no representa percentil poblacional ni puntuación clínica).",
};

export const FACET_COPY_EN: Record<string, LocalizedFacetCopy> = {
  N1: {
    label: "Anxiety",
    high: "You scan ahead closely for potential pitfalls and anticipate emerging risks with heightened alertness.",
    balanced: "You register realistic risks without persistent anticipatory tension.",
    low: "You remain steady and unhurried when outcomes are uncertain.",
    strengthHigh: "Thorough risk anticipation and early contingency planning.",
    strengthBalanced: "Measured vigilance that distinguishes plausible risks from distant noise.",
    strengthLow: "Calm composure during ambiguous rollouts and shifting plans.",
    blindSpotHigh: "Treating low-probability worries as urgent threats.",
    blindSpotBalanced: "Occasionally under-preparing for rare tail risks while staying relaxed.",
    blindSpotLow: "Underestimating legitimate early warning signals.",
  },
  N2: {
    label: "Anger",
    high: "Frustration and perceived unfairness register quickly and strongly.",
    balanced: "You notice irritation when standards slip and regulate expression in proportion to context.",
    low: "You rarely flare up even when expectations are missed or pushback intensifies.",
    strengthHigh: "Fast internal signal when boundaries or agreements are crossed.",
    strengthBalanced: "Proportionate assertiveness that names friction without escalating quickly.",
    strengthLow: "Steady tone during heated negotiations and disagreement.",
    blindSpotHigh: "Escalating tension before verifying intent.",
    blindSpotBalanced: "Sometimes hesitating between naming frustration plainly and letting it pass.",
    blindSpotLow: "Suppressing warranted pushback until resentment accumulates.",
  },
  N3: {
    label: "Depression",
    high: "Setbacks and heavy workloads noticeably weigh on your baseline optimism.",
    balanced: "Your mood dips transiently after losses and steadies again as context returns.",
    low: "You rebound from disappointment with consistently buoyant optimism.",
    strengthHigh: "Attentive appraisal of emotional weight and human cost.",
    strengthBalanced: "Grounded perspective that acknowledges disappointment without losing forward sight.",
    strengthLow: "Consistent emotional endurance across demanding cycles.",
    blindSpotHigh: "Discounting incremental wins during prolonged stretches.",
    blindSpotBalanced: "Under-signaling fatigue because recovery usually feels manageable.",
    blindSpotLow: "Moving past team fatigue before it is fully acknowledged.",
  },
  N4: {
    label: "Self-Consciousness",
    high: "You monitor closely how audiences interpret your words, tone, and presence.",
    balanced: "You stay mindful of social perception without being immobilized by scrutiny.",
    low: "You speak and act comfortably even in unfamiliar or high-visibility rooms.",
    strengthHigh: "Tactful sensitivity to audience expectations and subtle reactions.",
    strengthBalanced: "Adaptable poise that tunes presentation without excessive self-editing.",
    strengthLow: "Confident ease during unscripted or public moments.",
    blindSpotHigh: "Over-rehearsing drafts or withholding work until scrutiny feels zero.",
    blindSpotBalanced: "Occasional inconsistency between candid improvisation and guarded review.",
    blindSpotLow: "Missing subtle cues that an audience felt uneasy.",
  },
  N5: {
    label: "Immoderation",
    high: "Immediate rewards and urges feel vivid, making delayed gratification harder under fatigue.",
    balanced: "You enjoy selective indulgence while keeping core commitments intact.",
    low: "You resist short-term temptations and keep steady self-regulation.",
    strengthHigh: "Responsive appetite for momentum and rewarding experiences.",
    strengthBalanced: "Flexible pacing that balances immediate enjoyment with longer goals.",
    strengthLow: "Reliable discipline when stakes call for patience.",
    blindSpotHigh: "Trading long-term priorities for immediate comfort or distraction.",
    blindSpotBalanced: "Letting small exceptions quietly stack during stressful weeks.",
    blindSpotLow: "Becoming overly austere when light spontaneity would restore energy.",
  },
  N6: {
    label: "Vulnerability",
    high: "Compounding deadlines or sudden shocks feel taxing without deliberate recovery buffers.",
    balanced: "You absorb moderate pressure steadily and feel noticeable strain during stacked crises.",
    low: "You retain cognitive clarity even when timelines compress sharply.",
    strengthHigh: "Awareness of sustainable pacing and protective buffer planning.",
    strengthBalanced: "Realistic load monitoring that knows when to steady the pace or ask for backup.",
    strengthLow: "Reliable composure when situations demand calm triage.",
    blindSpotHigh: "Feeling overwhelmed before offloading reversible tasks.",
    blindSpotBalanced: "Delaying delegation until stacked pressure becomes unmistakable.",
    blindSpotLow: "Normalizing unsustainable workloads for yourself or collaborators.",
  },
  E1: {
    label: "Friendliness",
    high: "You radiate approachability and form warm interpersonal rapport quickly.",
    balanced: "You stay cordial and approachable once mutual context is established.",
    low: "You keep interpersonal warmth measured and selective.",
    strengthHigh: "Natural trust-building and immediate psychological ease in rooms.",
    strengthBalanced: "Authentic warmth calibrated to context without forced familiarity.",
    strengthLow: "Clear professional boundaries with minimal emotional spillover.",
    blindSpotHigh: "Softening firm feedback to protect rapport.",
    blindSpotBalanced: "Being read as slightly reserved in fast-moving social groups.",
    blindSpotLow: "Coming across as distant before colleagues understand your intent.",
  },
  E2: {
    label: "Gregariousness",
    high: "Group energy fuels you; lively collaborative environments feel restorative.",
    balanced: "You enjoy group collaboration in roughly equal measure with quiet solo focus.",
    low: "Solitude restores your energy reliably, while dense group time drains it.",
    strengthHigh: "Energizing group momentum and broad network reach.",
    strengthBalanced: "Versatile shift between lively workshops and uninterrupted solo synthesis.",
    strengthLow: "Sustained independent focus without social distraction.",
    blindSpotHigh: "Under-allocating quiet hours for deep synthesis.",
    blindSpotBalanced: "Over-scheduling both solo blocks and meetings in the same week.",
    blindSpotLow: "Missing informal alignment that surfaces in group rooms.",
  },
  E3: {
    label: "Assertiveness",
    high: "You step forward readily to take charge, frame direction, and voice preferences.",
    balanced: "You take the lead when clarity is needed and share the floor comfortably otherwise.",
    low: "You favor influence through preparation and listening rather than directing the room.",
    strengthHigh: "Decisive ownership and clear momentum during stalemates.",
    strengthBalanced: "Situational leadership that steps up or steps back smoothly.",
    strengthLow: "Space-creating listening that surfaces quieter perspectives.",
    blindSpotHigh: "Steering discussions before every angle finishes emerging.",
    blindSpotBalanced: "Ambiguous handoffs when groups cannot tell who holds the final call.",
    blindSpotLow: "Deferring clear calls that need an explicit owner.",
  },
  E4: {
    label: "Activity Level",
    high: "You sustain a brisk tempo and feel energized by full, kinetic schedules.",
    balanced: "You toggle smoothly between brisk bursts and deliberate recovery pacing.",
    low: "You prefer a measured, unhurried cadence with spacious thinking time.",
    strengthHigh: "High throughput and visible forward momentum.",
    strengthBalanced: "Sustainable tempo that accelerates for launches and slows for review.",
    strengthLow: "Unhurried sustainability that reduces rushed errors.",
    blindSpotHigh: "Confusing rapid motion with strategic leverage.",
    blindSpotBalanced: "Alternating pace unevenly with teams locked in constant sprint mode.",
    blindSpotLow: "Appearing slow to pivot inside fast-moving windows.",
  },
  E5: {
    label: "Excitement-Seeking",
    high: "Novelty, dynamic stakes, and stimulating environments actively engage you.",
    balanced: "You welcome occasional adventure grounded in reliable routines.",
    low: "Predictable, low-drama environments help you perform at your sharpest.",
    strengthHigh: "Appetite for bold opportunities and calculated experimentation.",
    strengthBalanced: "Selective risk appetite anchored by stable operating rhythms.",
    strengthLow: "Consistency in precision-focused, low-error operations.",
    blindSpotHigh: "Losing interest in essential maintenance work.",
    blindSpotBalanced: "Hesitating between protecting stability and pursuing asymmetric upside.",
    blindSpotLow: "Passing on promising moves simply because guarantees are absent.",
  },
  E6: {
    label: "Cheerfulness",
    high: "You express visible optimism and buoyancy that lift group energy.",
    balanced: "Your outlook reads measured — encouraging without glossing over constraints.",
    low: "Your demeanor leans sober, understated, and matter-of-fact.",
    strengthHigh: "Contagious morale across uncertain stretches.",
    strengthBalanced: "Credible encouragement rooted in plain facts rather than hype.",
    strengthLow: "Grounded realism free from forced positivity.",
    blindSpotHigh: "Smoothing over sober warnings with optimism.",
    blindSpotBalanced: "Under-projecting enthusiasm during moments that benefit from celebration.",
    blindSpotLow: "Being read as discouraged when simply staying neutral.",
  },
  O1: {
    label: "Imagination",
    high: "You generate vivid mental models, concepts, and unconventional scenarios readily.",
    balanced: "You pair practical reasoning with selective imaginative reframing.",
    low: "You anchor tightly in tangible, concrete realities rather than abstraction.",
    strengthHigh: "Original vision and reframing complex problems creatively.",
    strengthBalanced: "Practical creativity that links fresh ideas directly to real constraints.",
    strengthLow: "Pragmatic grounding free of speculative detours.",
    blindSpotHigh: "Exploring possibilities past committed delivery dates.",
    blindSpotBalanced: "Filtering out unusual concepts before giving them space to mature.",
    blindSpotLow: "Overlooking novel options outside familiar templates.",
  },
  O2: {
    label: "Artistic Interests",
    high: "Visual craft, design harmony, and sensory nuance carry strong personal weight.",
    balanced: "You appreciate thoughtful presentation while keeping utility central.",
    low: "Pure functionality consistently outweighs aesthetic polish in your choices.",
    strengthHigh: "Refined taste and elevated product or communication craft.",
    strengthBalanced: "Clean balance between functional clarity and appealing finish.",
    strengthLow: "Direct focus on core utility without over-polishing.",
    blindSpotHigh: "Investing extra cycles perfecting aesthetics before validating demand.",
    blindSpotBalanced: "Settling for adequate presentation when standout craft would differentiate.",
    blindSpotLow: "Undervaluing how visual polish shapes initial trust.",
  },
  O3: {
    label: "Emotionality",
    high: "Emotional texture and inner nuance closely inform how you interpret situations.",
    balanced: "You register emotional signals alongside objective facts.",
    low: "You prioritize detached analysis over subjective mood cues.",
    strengthHigh: "Nuanced empathy and sensitivity to subtle relational shifts.",
    strengthBalanced: "Integrated judgment combining factual rigor with emotional awareness.",
    strengthLow: "Analytical neutrality during emotionally charged calls.",
    blindSpotHigh: "Over-weighting transient mood shifts in durable plans.",
    blindSpotBalanced: "Occasionally shifting between logic-first and feeling-first framing unexpectedly.",
    blindSpotLow: "Missing emotional alignment required for smooth adoption.",
  },
  O4: {
    label: "Adventurousness",
    high: "You eagerly try unfamiliar methods, contexts, and experiments.",
    balanced: "You blend familiar anchors with selective exploration.",
    low: "You rely on proven routines and predictable transitions.",
    strengthHigh: "Rapid adaptation across unfamiliar environments.",
    strengthBalanced: "Measured experimentation that tests new paths while keeping reliable anchors.",
    strengthLow: "Operational continuity and low switching overhead.",
    blindSpotHigh: "Switching toward novelty before existing systems compound.",
    blindSpotBalanced: "Running pilots cautiously long enough to slow full commitment.",
    blindSpotLow: "Resisting useful upgrades simply because they alter habit.",
  },
  O5: {
    label: "Intellect",
    high: "Abstract frameworks, theoretical puzzles, and conceptual debate actively energize you.",
    balanced: "You engage theory selectively whenever it sharpens practical outcomes.",
    low: "You prefer concise, actionable steps over extended conceptual debate.",
    strengthHigh: "Deep conceptual synthesis and first-principles analysis.",
    strengthBalanced: "Applied curiosity that moves smoothly from model to execution.",
    strengthLow: "Direct clarity with low tolerance for needless theorizing.",
    blindSpotHigh: "Over-analyzing choices that simply need straightforward testing.",
    blindSpotBalanced: "Cutting deep theoretical exploration slightly short when timelines press.",
    blindSpotLow: "Skipping root-cause models when recurring problems resurface.",
  },
  O6: {
    label: "Liberalism",
    high: "You readily question legacy norms and re-examine conventional assumptions.",
    balanced: "You weigh tradition and reform pragmatically case by case.",
    low: "You respect established rules, standards, and tested structures.",
    strengthHigh: "Independent reform perspective when legacy rules stagnate.",
    strengthBalanced: "Pragmatic stewardship that preserves what works while updating what lags.",
    strengthLow: "Steadfast care for institutional consistency and order.",
    blindSpotHigh: "Discarding conventions that quietly prevent costly errors.",
    blindSpotBalanced: "Seeming non-committal during polarized debates between change and tradition.",
    blindSpotLow: "Maintaining outdated rules past their practical usefulness.",
  },
  A1: {
    label: "Trust",
    high: "You start from an assumption of good intent unless evidence points otherwise.",
    balanced: "You combine open collaboration with sensible verification.",
    low: "You verify motives and track records thoroughly before extending trust.",
    strengthHigh: "Low-friction onboarding and fast initial collaboration.",
    strengthBalanced: "Healthy open-yet-discerning posture in new partnerships.",
    strengthLow: "Disciplined due diligence against misaligned incentives.",
    blindSpotHigh: "Overlooking early warning signs in high-stakes commitments.",
    blindSpotBalanced: "Alternating unpredictably between quick trust and cautious checking.",
    blindSpotLow: "Creating guardedness that slows candid exchange.",
  },
  A2: {
    label: "Morality",
    high: "Direct honesty and principled straightforwardness guide your agreements.",
    balanced: "You value honesty while shaping delivery diplomatically for context.",
    low: "You remain comfortable with tactical framing and selective disclosure.",
    strengthHigh: "High credibility and unambiguous commitments.",
    strengthBalanced: "Integrity paired with tactical tact in sensitive conversations.",
    strengthLow: "Strategic poise inside competitive, zero-sum negotiations.",
    blindSpotHigh: "Disclosing leverage needlessly during firm negotiations.",
    blindSpotBalanced: "Blurring direct intent slightly when trying to soften hard truths.",
    blindSpotLow: "Eroding durable trust whenever maneuvers appear opaque.",
  },
  A3: {
    label: "Altruism",
    high: "Supporting others' progress comes readily and feels intrinsically rewarding.",
    balanced: "You assist willingly while keeping personal bandwidth visible.",
    low: "You prioritize your own core objectives and allocate help selectively.",
    strengthHigh: "Strong mentorship and dependable team backing.",
    strengthBalanced: "Generous support balanced with clear personal capacity limits.",
    strengthLow: "Focused protection of core individual deliverables.",
    blindSpotHigh: "Over-committing time to solve solvable problems for others.",
    blindSpotBalanced: "Accepting occasional favors or requests inconsistently under stress.",
    blindSpotLow: "Being read as overly transactional in shared initiatives.",
  },
  A4: {
    label: "Cooperation",
    high: "You naturally de-escalate friction and look for mutually workable terms.",
    balanced: "You collaborate smoothly yet hold firm when key principles are at stake.",
    low: "You stay comfortable with blunt debate and direct confrontation.",
    strengthHigh: "Durable coalitions and constructive conflict repair.",
    strengthBalanced: "Constructive middle path pairing active listening with clear boundaries.",
    strengthLow: "Willingness to surface hard truths without softening.",
    blindSpotHigh: "Conceding too early to preserve short-term harmony.",
    blindSpotBalanced: "Prolonging compromises that satisfy neither side cleanly.",
    blindSpotLow: "Escalating solvable differences into unnecessary standoffs.",
  },
  A5: {
    label: "Modesty",
    high: "You let results speak and rarely seek personal spotlight.",
    balanced: "You share team credit naturally while owning concrete contributions.",
    low: "You advocate decisively for your own visibility and impact.",
    strengthHigh: "Low-ego collaboration and receptive learning posture.",
    strengthBalanced: "Credible self-representation that respects shared team wins.",
    strengthLow: "Clear self-advocacy in competitive evaluations.",
    blindSpotHigh: "Under-representing achievements that merit recognition.",
    blindSpotBalanced: "Modulating visibility unevenly depending on audience familiarity.",
    blindSpotLow: "Over-claiming credit inside joint accomplishments.",
  },
  A6: {
    label: "Sympathy",
    high: "Human impact weighs heavily in how you evaluate decisions and trade-offs.",
    balanced: "You weigh compassion alongside objective operational constraints.",
    low: "You prioritize objective metrics over emotional hardship cues.",
    strengthHigh: "People-centered judgment that reinforces long-term trust.",
    strengthBalanced: "Balanced empathy that acknowledges impact while keeping choices practical.",
    strengthLow: "Tough-minded objectivity during difficult resource calls.",
    blindSpotHigh: "Delaying painful yet fair decisions too long.",
    blindSpotBalanced: "Appearing inconsistent when empathy overrides rules selectively.",
    blindSpotLow: "Delivering technically sound choices in overly blunt ways.",
  },
  C1: {
    label: "Self-Efficacy",
    high: "You back your own competence and expect to solve demanding challenges.",
    balanced: "Your confidence scales realistically with familiarity and evidence.",
    low: "You question readiness until skills are thoroughly rehearsed.",
    strengthHigh: "Resourceful ownership under ambiguity.",
    strengthBalanced: "Calibrated confidence that pairs self-trust with realistic preparation.",
    strengthLow: "Thorough preparation before making commitments.",
    blindSpotHigh: "Assuming improvisation can bridge genuine skill gaps.",
    blindSpotBalanced: "Second-guessing unfamiliar stretches slightly past readiness.",
    blindSpotLow: "Hesitating on growth opportunities you could already build into.",
  },
  C2: {
    label: "Orderliness",
    high: "Order, clean systems, and structured tracking keep you operating clearly.",
    balanced: "You keep essential structure while tolerating workable clutter.",
    low: "You work comfortably inside flexible, lightly structured setups.",
    strengthHigh: "Low operational friction and crisp handoffs.",
    strengthBalanced: "Functional organization that adapts without rigid overhead.",
    strengthLow: "Agility inside messy, early-stage environments.",
    blindSpotHigh: "Over-refining systems instead of shipping outputs.",
    blindSpotBalanced: "Letting documentation drift during high-velocity sprints.",
    blindSpotLow: "Losing track of details as complexity scales.",
  },
  C3: {
    label: "Dutifulness",
    high: "Honoring explicit commitments and formal obligations matters deeply.",
    balanced: "You follow core agreements reliably while applying judgment to edge cases.",
    low: "You prefer flexibility over strict adherence to formal rules.",
    strengthHigh: "Consistent dependability on promises made.",
    strengthBalanced: "Reliable follow-through paired with pragmatic discretion on stale rules.",
    strengthLow: "Pragmatic bypassing of outdated bureaucracy.",
    blindSpotHigh: "Honoring obsolete commitments past strategic value.",
    blindSpotBalanced: "Drawing inconsistent lines around which rules are negotiable.",
    blindSpotLow: "Eroding trust by bending shared agreements.",
  },
  C4: {
    label: "Achievement-Striving",
    high: "You set ambitious benchmarks and push steadily toward visible mastery.",
    balanced: "You pursue clear goals while preserving broader balance and sustainability.",
    low: "You value contentment and sufficiency over relentless escalation.",
    strengthHigh: "Sustained drive toward demanding benchmarks.",
    strengthBalanced: "Steady ambition that delivers meaningful milestones without chronic overdrive.",
    strengthLow: "Natural protection against hollow goal chasing.",
    blindSpotHigh: "Moving goalposts before acknowledging completed progress.",
    blindSpotBalanced: "Coasting occasionally when a stretch push would multiply impact.",
    blindSpotLow: "Under-targeting capacity when stakes reward stretch effort.",
  },
  C5: {
    label: "Self-Discipline",
    high: "You initiate demanding tasks promptly and carry them to completion.",
    balanced: "You follow through reliably once priority, momentum, or deadlines engage.",
    low: "Starting tedious work benefits from deliberate cues and small chunks.",
    strengthHigh: "Consistent execution independent of fleeting mood.",
    strengthBalanced: "Dependable finish rate that pairs structure with sensible rest.",
    strengthLow: "Acute detector for low-value or monotonous busywork.",
    blindSpotHigh: "Grinding through low-leverage work purely out of grit.",
    blindSpotBalanced: "Waiting for mild urgency before tackling unexciting admin.",
    blindSpotLow: "Deferring foundational tasks until pressure peaks.",
  },
  C6: {
    label: "Cautiousness",
    high: "You think multiple steps ahead and weigh consequences before committing.",
    balanced: "You scale analysis depth to how reversible the decision actually is.",
    low: "You act swiftly and adapt based on real-world feedback.",
    strengthHigh: "Low rate of avoidable unforced errors.",
    strengthBalanced: "Proportional rigor — quick on reversible bets, thorough on high-stakes calls.",
    strengthLow: "Fast iteration cadence when timing matters.",
    blindSpotHigh: "Analysis delays inside fast, reversible windows.",
    blindSpotBalanced: "Occasionally under-checking a sneaky irreversible dependency.",
    blindSpotLow: "Acting before basic downside checks are complete.",
  },
};

export const FACET_COPY_ES: Record<string, LocalizedFacetCopy> = {
  N1: {
    label: "Ansiedad",
    high: "Exploras posibles obstáculos con atención elevada y te anticipas a riesgos emergentes.",
    balanced: "Registras riesgos realistas sin mantener tensión anticipatoria constante.",
    low: "Conservas la calma y un ritmo sereno cuando el desenlace sigue siendo incierto.",
    strengthHigh: "Anticipación rigurosa de riesgos y planificación temprana de contingencias.",
    strengthBalanced: "Vigilancia equilibrada que distingue riesgos plausibles de ruido lejano.",
    strengthLow: "Serenidad estable ante despliegues ambiguos y planes cambiantes.",
    blindSpotHigh: "Tratar preocupaciones poco probables como amenazas urgentes.",
    blindSpotBalanced: "Subpreparar ocasionalmente riesgos extremos mientras mantienes calma.",
    blindSpotLow: "Subestimar señales tempranas legítimas de advertencia.",
  },
  N2: {
    label: "Ira",
    high: "La frustración y la injusticia percibida se activan con rapidez e intensidad.",
    balanced: "Notas la irritación cuando bajan los estándares y ajustas tu respuesta al contexto.",
    low: "Rara vez te alteras incluso ante incumplimientos o desacuerdos intensos.",
    strengthHigh: "Señal interna rápida cuando se vulneran límites o acuerdos.",
    strengthBalanced: "Firmeza proporcionada que señala fricciones sin escalar de golpe.",
    strengthLow: "Tono estable en negociaciones tensas y debates exigentes.",
    blindSpotHigh: "Escalar tensión antes de contrastar la intención real.",
    blindSpotBalanced: "Dudar a veces entre expresar el malestar con claridad o dejarlo pasar.",
    blindSpotLow: "Contener desacuerdos válidos hasta acumular desgaste.",
  },
  N3: {
    label: "Depresión",
    high: "Los contratiempos y la carga sostenida pesan de forma notable sobre tu optimismo base.",
    balanced: "Tu ánimo baja brevemente tras pérdidas y se estabiliza al recuperar perspectiva.",
    low: "Te recuperas de las decepciones con un optimismo consistentemente firme.",
    strengthHigh: "Evaluación atenta del peso emocional y del coste humano.",
    strengthBalanced: "Mirada realista que reconoce la decepción sin perder dirección.",
    strengthLow: "Resistencia emocional constante en ciclos exigentes.",
    blindSpotHigh: "Descontar pequeños avances durante etapas prolongadas.",
    blindSpotBalanced: "Comunicar poco el cansancio cuando parece manejable.",
    blindSpotLow: "Avanzar demasiado rápido sin reconocer la fatiga del equipo.",
  },
  N4: {
    label: "Timidez / Autoconciencia",
    high: "Observas de cerca cómo los demás interpretan tus palabras, tu tono y tu presencia.",
    balanced: "Tienes en cuenta la percepción social sin bloquearte ante el escrutinio.",
    low: "Hablas y actúas con soltura incluso en entornos nuevos o muy visibles.",
    strengthHigh: "Sensibilidad cuidadosa hacia las expectativas y matices de la audiencia.",
    strengthBalanced: "Aplomo adaptable que afina el mensaje sin sobreeditarse.",
    strengthLow: "Comodidad segura en momentos improvisados o públicos.",
    blindSpotHigh: "Sobre-ensayar borradores o retrasar entregas hasta no sentir escrutinio.",
    blindSpotBalanced: "Alternar de forma desigual entre espontaneidad directa y cautela excesiva.",
    blindSpotLow: "Pasar por alto señales sutiles de incomodidad en la audiencia.",
  },
  N5: {
    label: "Impulsividad",
    high: "Las recompensas inmediatas resultan muy vívidas y posponerlas cuesta más con fatiga.",
    balanced: "Disfrutas indulgencias puntuales manteniendo intactos tus compromisos clave.",
    low: "Resistes tentaciones a corto plazo y conservas autorregulación constante.",
    strengthHigh: "Apetito ágil por el impulso y las experiencias gratificantes.",
    strengthBalanced: "Ritmo flexible que equilibra disfrute presente con metas largas.",
    strengthLow: "Disciplina fiable cuando la situación exige paciencia.",
    blindSpotHigh: "Cambiar prioridades duraderas por alivio o distracción inmediata.",
    blindSpotBalanced: "Dejar que pequeñas excepciones se acumulen en semanas tensas.",
    blindSpotLow: "Volverte demasiado rígido cuando un gesto espontáneo renovaría energía.",
  },
  N6: {
    label: "Vulnerabilidad",
    high: "Los plazos acumulados o imprevistos bruscos resultan exigentes sin márgenes de recuperación.",
    balanced: "Absorbes presión moderada con estabilidad y sientes desgaste en crisis simultáneas.",
    low: "Mantienes claridad mental incluso cuando los plazos se comprimen drásticamente.",
    strengthHigh: "Conciencia del ritmo sostenible y de la necesidad de márgenes protectores.",
    strengthBalanced: "Seguimiento realista de la carga que detecta cuándo pedir apoyo.",
    strengthLow: "Compostura fiable cuando toca priorizar con calma bajo presión.",
    blindSpotHigh: "Sentir saturación antes de delegar tareas reversibles.",
    blindSpotBalanced: "Retrasar la delegación hasta que la presión acumulada ya es evidente.",
    blindSpotLow: "Normalizar cargas insostenibles para ti o para el equipo.",
  },
  E1: {
    label: "Cordialidad",
    high: "Transmitir cercanía y generar sintonía interpersonal cálida te sale con facilidad.",
    balanced: "Te muestras cordial y abierto una vez establecido un contexto mutuo.",
    low: "Mantienes una calidez interpersonal medida y selectiva.",
    strengthHigh: "Construcción natural de confianza y comodidad inmediata en grupo.",
    strengthBalanced: "Calidez auténtica calibrada al contexto sin familiaridad forzada.",
    strengthLow: "Límites profesionales claros con mínimo arrastre emocional.",
    blindSpotHigh: "Suavizar comentarios firmes para proteger la cercanía.",
    blindSpotBalanced: "Parecer algo reservado en dinámicas sociales muy aceleradas.",
    blindSpotLow: "Resultar distante antes de que comprendan tu intención.",
  },
  E2: {
    label: "Gregarismo",
    high: "La energía grupal te impulsa y los entornos colaborativos activos te revitalizan.",
    balanced: "Disfrutas el trabajo en grupo en proporción similar al foco tranquilo en solitario.",
    low: "La soledad repone tu energía con fiabilidad mientras los grupos densos agotan.",
    strengthHigh: "Impulso contagioso en grupo y amplitud de red.",
    strengthBalanced: "Transición versátil entre talleres dinámicos y síntesis en solitario.",
    strengthLow: "Concentración independiente sostenida sin distracción social.",
    blindSpotHigh: "Reservar poco tiempo silencioso para síntesis profunda.",
    blindSpotBalanced: "Saturar la semana con exceso tanto de reuniones como de bloques aislados.",
    blindSpotLow: "Perder alineación informal que surge dentro del grupo.",
  },
  E3: {
    label: "Asertividad",
    high: "Das un paso adelante con facilidad para liderar, marcar rumbo y expresar preferencias.",
    balanced: "Asumes dirección cuando falta claridad y compartes espacio el resto del tiempo.",
    low: "Prefieres influir mediante preparación y escucha antes que dirigir la sala.",
    strengthHigh: "Responsabilidad decidida y avance claro ante bloqueos.",
    strengthBalanced: "Liderazgo situacional que toma o cede la iniciativa con fluidez.",
    strengthLow: "Escucha que abre espacio para voces menos visibles.",
    blindSpotHigh: "Orientar el debate antes de escuchar todos los ángulos.",
    blindSpotBalanced: "Dejar ambigüedad sobre quién toma la decisión final.",
    blindSpotLow: "Posponer decisiones claras que requieren una voz responsable.",
  },
  E4: {
    label: "Nivel de Actividad",
    high: "Mantienes un ritmo ágil y te activas con agendas llenas y dinámicas.",
    balanced: "Alternas con naturalidad entre ráfagas rápidas y pausas deliberadas.",
    low: "Prefieres un paso medido y sin prisas con espacio para pensar.",
    strengthHigh: "Alta productividad y sensación visible de avance.",
    strengthBalanced: "Ritmo sostenible que acelera en lanzamientos y frena en revisiones.",
    strengthLow: "Cadencia serena que reduce errores por precipitación.",
    blindSpotHigh: "Confundir movimiento rápido con impacto estratégico.",
    blindSpotBalanced: "Descoordinar ritmos con equipos instalados en urgencia permanente.",
    blindSpotLow: "Parecer lento al girar dentro de ventanas cambiantes.",
  },
  E5: {
    label: "Búsqueda de Emociones",
    high: "La novedad, el reto dinámico y la estimulación activa te mantienen conectado.",
    balanced: "Disfrutas aventuras puntuales apoyadas en rutinas fiables.",
    low: "Los entornos estables y sin sobresaltos te permiten rendir con precisión.",
    strengthHigh: "Interés por oportunidades ambiciosas y experimentación calculada.",
    strengthBalanced: "Apetito selectivo de riesgo anclado en hábitos operativos claros.",
    strengthLow: "Consistencia en operaciones exigentes y de bajo margen de error.",
    blindSpotHigh: "Perder interés en el mantenimiento esencial.",
    blindSpotBalanced: "Dudar entre cuidar estabilidad o perseguir apuestas de mayor potencial.",
    blindSpotLow: "Descartar opciones prometedoras solo por carecer de garantías totales.",
  },
  E6: {
    label: "Alegría",
    high: "Expresas optimismo visible y vitalidad que elevan el ánimo del grupo.",
    balanced: "Tu actitud resulta medida: animas sin ocultar restricciones reales.",
    low: "Tu trato tiende a ser sobrio, discreto y directo.",
    strengthHigh: "Moral contagiosa en tramos inciertos.",
    strengthBalanced: "Ánimo creíble basado en hechos concretos y no en exageraciones.",
    strengthLow: "Realismo sobrio libre de positivismo forzado.",
    blindSpotHigh: "Suavizar advertencias serias con exceso de optimismo.",
    blindSpotBalanced: "Mostrar menos entusiasmo del útil al celebrar hitos clave.",
    blindSpotLow: "Parecer desanimado cuando simplemente mantienes neutralidad.",
  },
  O1: {
    label: "Imaginación",
    high: "Generas modelos mentales vívidos, conceptos y escenarios alternativos con soltura.",
    balanced: "Combinas razonamiento práctico con giros imaginativos selectivos.",
    low: "Te anclas en realidades tangibles y concretas antes que en abstracciones.",
    strengthHigh: "Visión original y capacidad de reencuadrar problemas complejos.",
    strengthBalanced: "Creatividad práctica que conecta ideas frescas con límites reales.",
    strengthLow: "Enfoque pragmático libre de desvíos especulativos.",
    blindSpotHigh: "Explorar posibilidades más allá de los plazos acordados.",
    blindSpotBalanced: "Filtrar demasiado pronto ideas inusuales antes de madurarlas.",
    blindSpotLow: "Pasar por alto opciones novedosas fuera de plantillas conocidas.",
  },
  O2: {
    label: "Intereses Artísticos",
    high: "El oficio visual, la armonía estética y el matiz sensorial pesan mucho en ti.",
    balanced: "Valoras una presentación cuidada manteniendo la utilidad como prioridad.",
    low: "La funcionalidad pura pesa claramente más que el adorno estético.",
    strengthHigh: "Criterio visual afinado y cuidado elevado en producto o comunicación.",
    strengthBalanced: "Equilibrio limpio entre claridad funcional y acabado atractivo.",
    strengthLow: "Foco directo en la utilidad esencial sin sobrepulir.",
    blindSpotHigh: "Invertir ciclos extra en estética antes de validar necesidad.",
    blindSpotBalanced: "Conformarse con acabados correctos cuando destacar elevaría confianza.",
    blindSpotLow: "Infravalorar cuánto influye la presentación en la confianza inicial.",
  },
  O3: {
    label: "Emotividad",
    high: "Los matices emocionales internos orientan de cerca cómo interpretas cada situación.",
    balanced: "Registras señales emocionales junto con evidencia objetiva.",
    low: "Priorizas el análisis distanciado sobre las pistas anímicas subjetivas.",
    strengthHigh: "Empatía matizada y lectura fina de cambios relacionales sutiles.",
    strengthBalanced: "Criterio integrado que suma rigor factual y conciencia emocional.",
    strengthLow: "Neutralidad analítica en decisiones emocionalmente cargadas.",
    blindSpotHigh: "Dar demasiado peso a cambios de humor pasajeros en planes largos.",
    blindSpotBalanced: "Alternar entre enfoque lógico y emocional sin avisar al entorno.",
    blindSpotLow: "Omitir la adhesión emocional necesaria para una buena adopción.",
  },
  O4: {
    label: "Aventura / Apertura a Novedad",
    high: "Acoges métodos, contextos y experimentos desconocidos con entusiasmo.",
    balanced: "Combinas referencias conocidas con exploración selectiva.",
    low: "Confías en rutinas probadas y transiciones predecibles.",
    strengthHigh: "Adaptación ágil en entornos poco familiares.",
    strengthBalanced: "Experimentación medida que prueba novedades preservando bases sólidas.",
    strengthLow: "Continuidad operativa y bajo coste de cambio.",
    blindSpotHigh: "Cambiar hacia lo nuevo antes de exprimir lo que ya funciona.",
    blindSpotBalanced: "Prolongar pilotos cautelosos retrasando decisiones claras.",
    blindSpotLow: "Resistir mejoras útiles solo porque alteran hábitos establecidos.",
  },
  O5: {
    label: "Intelecto",
    high: "Los marcos abstractos, problemas complejos y el debate conceptual te motivan intensamente.",
    balanced: "Entras en teoría de forma selectiva cuando mejora resultados prácticos.",
    low: "Prefieres pasos claros y accionables frente a debate conceptual largo.",
    strengthHigh: "Síntesis conceptual profunda y análisis desde primeros principios.",
    strengthBalanced: "Curiosidad aplicada que salta con fluidez del modelo a la acción.",
    strengthLow: "Claridad directa con baja tolerancia a rodeos teóricos.",
    blindSpotHigh: "Sobre-analizar decisiones que solo requieren una prueba sencilla.",
    blindSpotBalanced: "Recortar exploración conceptual profunda cuando apremia el tiempo.",
    blindSpotLow: "Omitir causas raíz cuando se repiten problemas similares.",
  },
  O6: {
    label: "Liberalismo / Cuestionamiento",
    high: "Cuestionas normas heredadas y revisas supuestos convencionales con naturalidad.",
    balanced: "Sopesas tradición y reforma de manera pragmática caso por caso.",
    low: "Respetas reglas establecidas, estándares y estructuras contrastadas.",
    strengthHigh: "Criterio independiente para renovar normas estancadas.",
    strengthBalanced: "Gestión pragmática que conserva lo útil y actualiza lo obsoleto.",
    strengthLow: "Cuidado constante por la consistencia y el orden institucional.",
    blindSpotHigh: "Descartar convenciones que prevenían fallos costosos en silencio.",
    blindSpotBalanced: "Parecer indeciso en debates polarizados entre cambio y tradición.",
    blindSpotLow: "Mantener reglas antiguas más allá de su utilidad práctica.",
  },
  A1: {
    label: "Confianza",
    high: "Partes de la buena intención ajena salvo que la evidencia indique lo contrario.",
    balanced: "Combinas colaboración abierta con verificación sensata.",
    low: "Contrastas motivos y trayectoria antes de abrir confianza plena.",
    strengthHigh: "Integración ágil y colaboración inicial sin fricción.",
    strengthBalanced: "Postura abierta y criteriosa en nuevas alianzas.",
    strengthLow: "Debida diligencia frente a incentivos mal alineados.",
    blindSpotHigh: "Pasar por alto señales tempranas en compromisos relevantes.",
    blindSpotBalanced: "Oscilar entre confianza rápida y comprobación cautelosa.",
    blindSpotLow: "Generar reservas que ralentizan el intercambio sincero.",
  },
  A2: {
    label: "Moralidad / Franqueza",
    high: "La honestidad directa y los acuerdos claros guían tus decisiones.",
    balanced: "Valoras la honestidad adaptando la forma con tacto según contexto.",
    low: "Te manejas con comodidad en encuadres tácticos y divulgación selectiva.",
    strengthHigh: "Alta credibilidad y compromisos sin ambigüedad.",
    strengthBalanced: "Integridad acompañada de diplomacia práctica en temas delicados.",
    strengthLow: "Templanza táctica en negociaciones competitivas de suma cero.",
    blindSpotHigh: "Revelar margen de negociación sin necesidad en pactos duros.",
    blindSpotBalanced: "Difuminar ligeramente tu intención al suavizar verdades difíciles.",
    blindSpotLow: "Erosionar confianza duradera cuando las maniobras parecen opacas.",
  },
  A3: {
    label: "Altruismo",
    high: "Apoyar el progreso de otras personas te sale con facilidad y resulta gratificante.",
    balanced: "Ayudas con buena disposición manteniendo visible tu propia capacidad.",
    low: "Priorizas tus objetivos clave y asignas ayuda de forma selectiva.",
    strengthHigh: "Mentoría sólida y respaldo constante al equipo.",
    strengthBalanced: "Apoyo generoso equilibrado con límites claros de tiempo.",
    strengthLow: "Protección clara de tus entregables principales.",
    blindSpotHigh: "Comprometer demasiado tiempo resolviendo problemas ajenos abordables.",
    blindSpotBalanced: "Responder de manera desigual a peticiones puntuales bajo presión.",
    blindSpotLow: "Ser percibido como demasiado transaccional en proyectos compartidos.",
  },
  A4: {
    label: "Cooperación",
    high: "Desactivas fricciones con naturalidad y buscas salidas viables para todos.",
    balanced: "Colaboras con fluidez manteniendo firmeza en principios esenciales.",
    low: "Te sientes cómodo con el debate directo y la discrepancia abierta.",
    strengthHigh: "Alianzas duraderas y reparación constructiva de conflictos.",
    strengthBalanced: "Vía media constructiva que combina escucha activa y límites nítidos.",
    strengthLow: "Disposición a exponer verdades difíciles sin rodeos.",
    blindSpotHigh: "Ceder demasiado pronto para sostener armonía inmediata.",
    blindSpotBalanced: "Prolongar compromisos intermedios que no satisfacen bien a nadie.",
    blindSpotLow: "Escalar diferencias resolubles en bloqueos innecesarios.",
  },
  A5: {
    label: "Modestia",
    high: "Dejas que hablen los resultados y rara vez buscas protagonismo.",
    balanced: "Compartes crédito con naturalidad asumiendo tus aportes concretos.",
    low: "Defiendes con decisión tu visibilidad y tu impacto personal.",
    strengthHigh: "Colaboración sin ego y apertura real al aprendizaje.",
    strengthBalanced: "Representación creíble que respeta logros compartidos.",
    strengthLow: "Autodefensa clara en evaluaciones competitivas.",
    blindSpotHigh: "Infravalorar logros propios que merecen reconocimiento.",
    blindSpotBalanced: "Modular la visibilidad de forma irregular según la audiencia.",
    blindSpotLow: "Atribuirse más peso del compartido en victorias conjuntas.",
  },
  A6: {
    label: "Simpatía / Compasión",
    high: "El impacto humano pesa mucho al evaluar decisiones y contrapartidas.",
    balanced: "Sopesas empatía junto con restricciones operativas objetivas.",
    low: "Priorizas métricas objetivas frente a señales emocionales de dificultad.",
    strengthHigh: "Criterio centrado en las personas que protege confianza a largo plazo.",
    strengthBalanced: "Empatía equilibrada que reconoce impactos manteniendo viabilidad práctica.",
    strengthLow: "Objetividad firme en recortes o reasignaciones difíciles.",
    blindSpotHigh: "Retrasar decisiones dolorosas pero justas más de lo debido.",
    blindSpotBalanced: "Parecer inconsistente si la empatía excepciona reglas de forma puntual.",
    blindSpotLow: "Comunicar opciones técnicamente válidas con excesiva dureza.",
  },
  C1: {
    label: "Autoeficacia",
    high: "Confías en tu competencia y esperas resolver desafíos exigentes.",
    balanced: "Tu confianza escala de forma realista según experiencia y evidencia.",
    low: "Cuestionas tu preparación hasta ensayar a fondo las habilidades.",
    strengthHigh: "Responsabilidad ingeniosa ante la ambigüedad.",
    strengthBalanced: "Confianza calibrada que combina seguridad propia con preparación realista.",
    strengthLow: "Preparación rigurosa antes de asumir compromisos.",
    blindSpotHigh: "Asumir que improvisar compensará brechas reales de habilidad.",
    blindSpotBalanced: "Dudar un poco de más ante retos nuevos ya alcanzables.",
    blindSpotLow: "Postergar oportunidades de crecimiento en las que podrías avanzar.",
  },
  C2: {
    label: "Orden",
    high: "El orden, los sistemas limpios y el seguimiento claro te ayudan a rendir.",
    balanced: "Mantienes estructura esencial tolerando cierto desorden operativo.",
    low: "Trabajas con soltura en entornos flexibles y poco estructurados.",
    strengthHigh: "Baja fricción operativa y traspasos precisos.",
    strengthBalanced: "Organización funcional adaptable sin carga burocrática.",
    strengthLow: "Agilidad en entornos tempranos y cambiantes.",
    blindSpotHigh: "Perfeccionar sistemas en lugar de entregar resultados.",
    blindSpotBalanced: "Descuidar documentación durante semanas de mucha velocidad.",
    blindSpotLow: "Perder trazabilidad cuando aumenta la complejidad.",
  },
  C3: {
    label: "Sentido del Deber",
    high: "Cumplir compromisos explícitos y obligaciones formales tiene gran peso para ti.",
    balanced: "Sigues acuerdos esenciales aplicando criterio en casos límite.",
    low: "Prefieres flexibilidad antes que apego estricto a reglas formales.",
    strengthHigh: "Fiabilidad constante en las promesas asumidas.",
    strengthBalanced: "Cumplimiento fiable acompañado de discernimiento ante normas caducas.",
    strengthLow: "Capacidad pragmática para sortear burocracia obsoleta.",
    blindSpotHigh: "Sostener compromisos antiguos más allá de su valor actual.",
    blindSpotBalanced: "Trazar líneas variables sobre qué normas admiten excepción.",
    blindSpotLow: "Debilitar confianza al flexibilizar acuerdos compartidos.",
  },
  C4: {
    label: "Orientación al Logro",
    high: "Fijas metas ambiciosas y empujas con constancia hacia dominio visible.",
    balanced: "Persigues metas claras preservando equilibrio y sostenibilidad global.",
    low: "Valoras la suficiencia y el bienestar por encima de la escalada constante.",
    strengthHigh: "Empuje sostenido hacia objetivos exigentes.",
    strengthBalanced: "Ambición constante que cumple hitos relevantes sin sobreexigencia crónica.",
    strengthLow: "Protección natural frente a perseguir metas vacías.",
    blindSpotHigh: "Mover el listón antes de reconocer avances logrados.",
    blindSpotBalanced: "Relajar el empuje cuando un esfuerzo extra multiplicaría impacto.",
    blindSpotLow: "Apuntar por debajo de tu capacidad cuando el contexto premia estirarse.",
  },
  C5: {
    label: "Autodisciplina",
    high: "Inicias tareas exigentes con prontitud y las llevas hasta el cierre.",
    balanced: "Cumples con constancia cuando aparecen prioridad, ritmo o fecha límite.",
    low: "Arrancar tareas tediosas mejora con señales concretas y pasos breves.",
    strengthHigh: "Ejecución constante independiente del estado de ánimo.",
    strengthBalanced: "Buen índice de cierre combinando estructura y descanso sensato.",
    strengthLow: "Detector agudo de trabajo rutinario o de bajo valor.",
    blindSpotHigh: "Persistir en tareas de bajo impacto solo por tenacidad.",
    blindSpotBalanced: "Esperar leve urgencia antes de abordar gestión poco estimulante.",
    blindSpotLow: "Posponer tareas base hasta que la presión alcanza su punto alto.",
  },
  C6: {
    label: "Cautela",
    high: "Piensas varios pasos adelante y ponderas consecuencias antes de actuar.",
    balanced: "Ajustas la profundidad del análisis según cuán reversible sea la decisión.",
    low: "Actúas rápido y adaptas sobre la marcha con retroalimentación real.",
    strengthHigh: "Baja tasa de errores evitables no forzados.",
    strengthBalanced: "Rigor proporcional: ágil en apuestas reversibles y minucioso en irreversibles.",
    strengthLow: "Iteración veloz cuando el momento resulta decisivo.",
    blindSpotHigh: "Retrasos por análisis dentro de ventanas rápidas y reversibles.",
    blindSpotBalanced: "Revisar de menos alguna dependencia irreversible ocasional.",
    blindSpotLow: "Actuar antes de completar controles básicos de riesgo.",
  },
};

export interface LocalizedStrings {
  insufficientFacet: string;
  unavailableStrength: string;
  unavailableBlindSpot: string;
  insufficientExecutive: string;
  scaleDisclaimer: string;
  ui: {
    eyebrow: string;
    subtitle: string;
    switchThemeLight: string;
    switchThemeDark: string;
    print: string;
    sample54: string;
    singleView: string;
    compareView: string;
    personaSectionLabel: string;
    compareSectionLabel: string;
    compareLeftLabel: string;
    compareRightLabel: string;
    syntheticNotice: string;
    executiveHeading: string;
    methodologyLabel: string;
    thresholdsLabel: string;
    localizationLabel: string;
    domainEyebrow: string;
    domainHeading: string;
    domainLegend: string;
    splitSuffix: string;
    strengthLabel: string;
    blindSpotLabel: string;
    showEvidence: string;
    hideEvidence: string;
    interactionsHeading: string;
    commLabel: string;
    decisionLabel: string;
    commBoxTitle: string;
    decisionBoxTitle: string;
    playbookHeading: string;
    activityLabel: string;
    timeLabel: string;
    outcomeLabel: string;
    reflectionLabel: string;
    unsuitableLabel: string;
    shareEyebrow: string;
    peakFacetsLabel: string;
    shareFooterLeft: string;
    methodologySectionHeading: string;
  };
}

export const LOCALE_STRINGS: Record<Neo120Locale, LocalizedStrings> = {
  en: {
    insufficientFacet: "Insufficient information (at least 3 of 4 facet items are required).",
    unavailableStrength: "Unavailable until sufficient items are answered.",
    unavailableBlindSpot: "Unavailable until sufficient items are answered.",
    insufficientExecutive:
      "Complete at least 80% of items per domain to generate a complete 30-facet executive synthesis.",
    scaleDisclaimer:
      "Scores are linear 0–100 transformations of raw 1–5 item means and MUST NOT be presented as population normative percentiles, clinical diagnoses, or peer rankings.",
    ui: {
      eyebrow: "Psypher Deep // Experimental 30-Facet IPIP-NEO-120 Preview",
      subtitle:
        "Synthetic editorial examples only · Public-domain Johnson (2014) items · Non-normative 0–100 scale",
      switchThemeLight: "Stockholm",
      switchThemeDark: "Obsidian",
      print: "Print / PDF",
      sample54: "54-Item Sample",
      singleView: "Single Dossier",
      compareView: "Compare 2 Personas",
      personaSectionLabel: "Inspect 7 Synthetic Editorial Examples (NOT validated personality categories)",
      compareSectionLabel: "Side-by-Side Comparison (Warm Connector & Assertive Driver share 79/100 Extraversion)",
      compareLeftLabel: "Profile A",
      compareRightLabel: "Profile B",
      syntheticNotice:
        "Synthetic editorial demonstration — generated from explicit facet targets, not real customer data or validated personality types.",
      executiveHeading: "Executive Synthesis (Domain + Facet Spread)",
      methodologyLabel: "Methodology Disclosure:",
      thresholdsLabel: "Threshold Conventions:",
      localizationLabel: "Localization Status:",
      domainEyebrow: "Five-Domain Architecture",
      domainHeading: "Domain Averages vs. Internal 6-Facet Spread",
      domainLegend: "Hollow dots = 6 individual facets · Bar = domain mean (0–100 raw linear)",
      splitSuffix: "pt facet split",
      strengthLabel: "Strength:",
      blindSpotLabel: "Blind spot:",
      showEvidence: "Evidence & uncertainty",
      hideEvidence: "Hide evidence",
      interactionsHeading: "Facet-Level Interactions, Communication & Decisions",
      commLabel: "Communication:",
      decisionLabel: "Decision reflection:",
      commBoxTitle: "Communication Preferences",
      decisionBoxTitle: "Decision-Making Reflections",
      playbookHeading: "Personalized Behavioral Experiments (6-Field Protocol)",
      activityLabel: "Activity:",
      timeLabel: "Time:",
      outcomeLabel: "Observable outcome:",
      reflectionLabel: "Reflection:",
      unsuitableLabel: "When unsuitable:",
      shareEyebrow: "Shareable Identity Summary · Private Answers Excluded",
      peakFacetsLabel: "Peak Facets:",
      shareFooterLeft: "IPIP-NEO-120 · NON-NORMATIVE",
      methodologySectionHeading: "Methodology, Threshold Conventions & Limitations",
    },
  },
  es: {
    insufficientFacet: "Información insuficiente (se requieren al menos 3 de 4 ítems de la faceta).",
    unavailableStrength: "No disponible hasta responder suficientes ítems.",
    unavailableBlindSpot: "No disponible hasta responder suficientes ítems.",
    insufficientExecutive:
      "Completa al menos el 80% de los ítems por dominio para generar una síntesis ejecutiva de 30 facetas.",
    scaleDisclaimer:
      "Las puntuaciones son transformaciones lineales 0–100 de medias brutas 1–5 y NO deben presentarse como percentiles normativos poblacionales, diagnósticos clínicos ni comparaciones frente a pares.",
    ui: {
      eyebrow: "Psypher Deep // Vista Experimental IPIP-NEO-120 de 30 Facetas",
      subtitle:
        "Solo ejemplos editoriales sintéticos · Ítems públicos de Johnson (2014) · Escala no normativa 0–100",
      switchThemeLight: "Stockholm",
      switchThemeDark: "Obsidian",
      print: "Imprimir / PDF",
      sample54: "Muestra 54 Ítems",
      singleView: "Informe Único",
      compareView: "Comparar 2 Perfiles",
      personaSectionLabel: "Explorar 7 Ejemplos Editoriales Sintéticos (NO son tipos validados de personalidad)",
      compareSectionLabel: "Comparación Lado a Lado (Conector Cálido e Impulsor Asertivo comparten 79/100 Extraversión)",
      compareLeftLabel: "Perfil A",
      compareRightLabel: "Perfil B",
      syntheticNotice:
        "Demostración editorial sintética generada desde objetivos explícitos de faceta; no son datos reales ni categorías validadas.",
      executiveHeading: "Síntesis Ejecutiva (Dominios + Dispersión de Facetas)",
      methodologyLabel: "Divulgación Metodológica:",
      thresholdsLabel: "Convenciones de Umbral:",
      localizationLabel: "Estado de Localización:",
      domainEyebrow: "Arquitectura de Cinco Dominios",
      domainHeading: "Promedios de Dominio frente a Dispersión Interna de 6 Facetas",
      domainLegend: "Puntos huecos = 6 facetas individuales · Barra = media del dominio (0–100 lineal)",
      splitSuffix: "pts de brecha",
      strengthLabel: "Fortaleza:",
      blindSpotLabel: "Punto ciego:",
      showEvidence: "Evidencia e incertidumbre",
      hideEvidence: "Ocultar evidencia",
      interactionsHeading: "Interacciones entre Facetas, Comunicación y Decisiones",
      commLabel: "Comunicación:",
      decisionLabel: "Reflexión de decisión:",
      commBoxTitle: "Preferencias de Comunicación",
      decisionBoxTitle: "Reflexiones de Toma de Decisiones",
      playbookHeading: "Experimentos Conductuales Personalizados (Protocolo de 6 Campos)",
      activityLabel: "Actividad:",
      timeLabel: "Tiempo:",
      outcomeLabel: "Resultado observable:",
      reflectionLabel: "Reflexión:",
      unsuitableLabel: "Cuándo evitarlo:",
      shareEyebrow: "Resumen Compartible · Respuestas Privadas Excluidas",
      peakFacetsLabel: "Facetas Destacadas:",
      shareFooterLeft: "IPIP-NEO-120 · NO NORMATIVO",
      methodologySectionHeading: "Metodología, Convenciones de Umbral y Limitaciones",
    },
  },
};

export function formatDomainSummary(
  locale: Neo120Locale,
  domainLabel: string,
  domainScore: number | null,
  spread: number | null,
  isDivergent: boolean,
  highestLabel: string | null,
  highestCode: string | null,
  highestScore: number | null,
  lowestLabel: string | null,
  lowestCode: string | null,
  lowestScore: number | null
): string {
  if (domainScore === null || !highestLabel || !lowestLabel || highestScore === null || lowestScore === null) {
    return locale === "es"
      ? `${domainLabel}: respuestas insuficientes para interpretar este dominio con fiabilidad.`
      : `${domainLabel}: insufficient responses to interpret this domain reliably.`;
  }
  if (isDivergent) {
    return locale === "es"
      ? `${domainLabel} promedia ${domainScore}/100, pero oculta una brecha interna de ${spread} puntos: ${highestLabel} (${highestCode} ${highestScore}/100) frente a ${lowestLabel} (${lowestCode} ${lowestScore}/100). Una etiqueta general aplanaría este matiz.`
      : `${domainLabel} averages ${domainScore}/100 overall, yet spans a ${spread}-point internal split: elevated ${highestLabel} (${highestCode} ${highestScore}/100) contrasted with restrained ${lowestLabel} (${lowestCode} ${lowestScore}/100). Broad domain labels alone would flatten this profile.`;
  }
  if (spread !== null && spread < 10) {
    if (spread === 0) {
      return locale === "es"
        ? `${domainLabel} se mantiene completamente uniforme en ${domainScore}/100 en las seis facetas medidas, sin contraste interno significativo.`
        : `${domainLabel} reads uniformly at ${domainScore}/100 across all six measured facets, with no meaningful internal contrast.`;
    }
    return locale === "es"
      ? `${domainLabel} se mantiene muy consistente en ${domainScore}/100 (variación mínima de ${spread} puntos entre facetas medidas).`
      : `${domainLabel} reads consistently at ${domainScore}/100 (minimal ${spread}-point variation across measured facets).`;
  }
  return locale === "es"
    ? `${domainLabel} se mantiene consistente en ${domainScore}/100 (brecha moderada de ${spread} puntos entre ${lowestLabel} ${lowestScore}/100 y ${highestLabel} ${highestScore}/100).`
    : `${domainLabel} reads consistently at ${domainScore}/100 (moderate ${spread}-point spread from ${lowestLabel} ${lowestScore}/100 to ${highestLabel} ${highestScore}/100).`;
}

export function formatExecutiveSummary(
  locale: Neo120Locale,
  topLabel: string,
  topScore: number,
  lowLabel: string,
  lowScore: number,
  divergentCount: number,
  peakSummary: string
): string {
  if (locale === "es") {
    return `Tu dominio más alto es ${topLabel} (${topScore}/100) y el más bajo es ${lowLabel} (${lowScore}/100). En las 30 facetas, ${divergentCount} dominio(s) presentan una brecha interna marcada (≥25 pts) donde el promedio amplio oculta hábitos distintos. Facetas destacadas: ${peakSummary}.`;
  }
  return `Your highest domain is ${topLabel} (${topScore}/100) and lowest is ${lowLabel} (${lowScore}/100). Across 30 facets, ${divergentCount} domain(s) show a divergent internal spread (≥25 pts) where broad trait labels alone would blur distinct habits. Peak facets: ${peakSummary}.`;
}
