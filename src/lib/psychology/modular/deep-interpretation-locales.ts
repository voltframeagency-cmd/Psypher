import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";

export interface WithinDomainPatternCopy {
  eyebrow: string;
  headline: string;
  whatPatternSuggests: string;
  everydayManifestation: string;
  whenAdvantageous: string;
  whenCostly: string;
  reflectionQuestion: string;
  connectionContext: string;
}

/**
 * Original Wave 5D within-domain pattern library (EN & ES).
 *
 * Principles:
 * - Zero verbatim copyrighted passages.
 * - Zero diagnostic/clinical/accusatory language.
 * - Zero population-relative claims ("more than most", "than others", "higher than average").
 * - Tentative, hypothesis-framed phrasing inviting reader verification (Finn Level 1 -> Level 2).
 * - Avoid stray numeric digits inside prose so Quality Lab numerical-token audits stay 100% traceable.
 */
export const WITHIN_DOMAIN_PATTERN_COPY: Record<
  Neo120Locale,
  Record<string, WithinDomainPatternCopy>
> = {
  en: {
    // ── CONSCIENTIOUSNESS ─────────────────────────────────────────
    c_ambition_without_structure: {
      eyebrow: "Ambition Without Structure",
      headline: "You may chase demanding goals while everyday routines lag behind.",
      whatPatternSuggests:
        "Your responses point toward noticeably stronger drive for challenging outcomes than interest in maintaining neat, repeatable systems. High ambition and lighter structure can easily coexist inside the same mid-range total.",
      everydayManifestation:
        "A difficult, high-stakes project may hold your attention effortlessly even while routine administration, inbox upkeep, or filing details quietly compete for last place.",
      whenAdvantageous:
        "This mix helps during early breakthrough pushes, ambiguous launches, and sprints where momentum matters more than polished checklists.",
      whenCostly:
        "When targets feel routine or unexciting, unfinished administrative loops can quietly pile up and stall progress on the very ambitions you care about.",
      reflectionQuestion:
        "What happens to your discipline when an objective stops feeling ambitious?",
      connectionContext:
        "Achievement striving and self-efficacy pull strongly upward while orderliness sits much lower; reading the broad average alone misses why your follow-through feels intense on some goals and elusive on routine upkeep.",
    },
    c_structure_without_urgency: {
      eyebrow: "Structure Without Urgency",
      headline: "You may keep systems steady while feeling little pull toward steeper targets.",
      whatPatternSuggests:
        "Your answers favor dependable organization and meeting clear responsibilities over chasing escalating personal benchmarks. You likely prefer preserving workable order rather than constantly raising the bar.",
      everydayManifestation:
        "You may feel genuine satisfaction keeping workflows tidy, honoring agreements on schedule, and stabilizing recurring processes while feeling less compelled to invent aggressive stretch goals.",
      whenAdvantageous:
        "Teams rely on this steadiness during operational maintenance, quality stewardship, and phases where reliable consistency beats restless expansion.",
      whenCostly:
        "Maintaining a smooth, familiar system can quietly take priority over stepping back to ask whether that system still points toward your most important priorities.",
      reflectionQuestion:
        "How often does keeping an effective system running take priority over questioning whether it still serves your goals?",
      connectionContext:
        "Orderliness and dutifulness anchor your profile upward while achievement striving stays modest; the broad average hides the difference between structured stewardship and ambitious goal pursuit.",
    },
    c_cautious_perfectionism: {
      eyebrow: "Thorough Risk Checking",
      headline: "You may prepare carefully long before a plan feels ready to release.",
      whatPatternSuggests:
        "Elevated orderliness paired with deliberate cautiousness suggests a preference for checking edge cases and organizing variables before committing publicly.",
      everydayManifestation:
        "Drafts, budgets, or operational plans may receive thorough revision loops to ensure surprises are contained before anyone else sees them.",
      whenAdvantageous:
        "Valuable for irreversible decisions, compliance reviews, technical handoffs, and complex projects where small oversights carry steep downstream cost.",
      whenCostly:
        "On reversible, low-risk tasks, extra checking can slow down early feedback and consume energy that could move larger priorities forward.",
      reflectionQuestion:
        "Which piece of work currently waiting for one more review is actually reversible enough to test now?",
      connectionContext:
        "Strong organization and cautious deliberation reinforce each other, making careful vetting feel natural—even when speed and iteration would carry lower risk.",
    },
    c_impulsive_drive: {
      eyebrow: "Fast-Start Drive",
      headline: "You may move quickly toward clear targets with lighter pre-checks.",
      whatPatternSuggests:
        "High achievement striving paired with lower cautiousness points toward learning by starting fast and adjusting once momentum is underway.",
      everydayManifestation:
        "When a compelling opportunity opens, you may commit energy rapidly and refine the details on the fly rather than building an exhaustive plan upfront.",
      whenAdvantageous:
        "Strong in fast-changing environments, exploratory prototypes, and moments where hesitation costs momentum.",
      whenCostly:
        "On high-stakes or hard-to-reverse commitments, skipping a brief pause can introduce avoidable rework or overlooked edge cases.",
      reflectionQuestion:
        "Where could a five-minute pause to check downside risk preserve your speed rather than dampen it?",
      connectionContext:
        "Strong drive paired with relaxed caution creates energetic execution speed whose trade-off depends squarely on decision reversibility.",
    },
    c_duty_anchored: {
      eyebrow: "Promise-Anchored Reliability",
      headline: "Your follow-through may sharpen fastest when someone else counts on you.",
      whatPatternSuggests:
        "Dutifulness stands noticeably above personal organization or competitive ambition, suggesting commitments to specific people or principles anchor your effort.",
      everydayManifestation:
        "Shared deadlines and explicit promises may spark crisp execution effortlessly, while unmonitored solo projects drift without an external anchor.",
      whenAdvantageous:
        "Creates strong dependability inside collaborative teams, client commitments, and trust-based partnerships.",
      whenCostly:
        "Personal goals without an external promise attached can stall indefinitely, or obligations to others can crowd out your own priorities.",
      reflectionQuestion:
        "Which personal goal would benefit from a simple, light external promise rather than relying on solo willpower?",
      connectionContext:
        "When dutifulness outpaces orderliness or achievement striving, accountability to people often drives follow-through more reliably than neat checklists.",
    },
    c_uniform_high: {
      eyebrow: "Consistent Execution",
      headline: "Steady discipline appears across organization, follow-through, and caution.",
      whatPatternSuggests:
        "All six facets sit consistently in the upper range, pointing toward broad, even reliability across planning, personal standards, and completion.",
      everydayManifestation:
        "Whether managing solo routines or team commitments, you may instinctively build structure, track details, and see threads through to closure.",
      whenAdvantageous:
        "Provides calm, dependable execution during complex multi-step work and long-horizon projects.",
      whenCostly:
        "Even high consistency can reduce slack for spontaneous experimentation, delegation of rough drafts, or unscheduled rest.",
      reflectionQuestion:
        "Where could you intentionally leave a reversible task loosely structured this week to see what energy returns?",
      connectionContext:
        "Because facets sit tightly grouped near the top, your Conscientiousness reflects uniform habits rather than a hidden internal tug-of-war.",
    },
    c_uniform_low: {
      eyebrow: "Adaptive Flexibility",
      headline: "You may prefer light, responsive pacing over rigid systems.",
      whatPatternSuggests:
        "Your six facets sit consistently in the flexible lower range, reflecting comfort working without heavy checklists or tightly scripted schedules.",
      everydayManifestation:
        "Plans may evolve naturally around immediate priorities and fresh information rather than fixed weekly templates.",
      whenAdvantageous:
        "Helpful in fluid environments where rigid processes break down or rapid improvisation creates real value.",
      whenCostly:
        "Detail-heavy delivery stretches or long-horizon tracking can create late crunches when zero lightweight scaffolding is in place.",
      reflectionQuestion:
        "Which single minimal external reminder would protect your freedom by taking repetitive mental juggling off your plate?",
      connectionContext:
        "Lower self-reported structure reflects preference for flexibility and spontaneity—not lack of intelligence, care, or capability.",
    },
    c_flat_balanced: {
      eyebrow: "Evenly Balanced Structure",
      headline: "Your structure habits sit evenly near the center without one dominant driver.",
      whatPatternSuggests:
        "All six facets cluster tightly within a narrow range near the midpoint, meaning no single habit dramatically overshadows the rest.",
      everydayManifestation:
        "How organized, driven, or cautious you feel may shift smoothly depending on the stakes, the role, and the people involved.",
      whenAdvantageous:
        "Gives you room to dial structure up for complex milestones and relax it during open-ended exploration.",
      whenCostly:
        "Because no automatic default takes over, ambiguous weeks can leave you drifting between loose improvisation and sudden catch-up bursts.",
      reflectionQuestion:
        "Which specific situations bring out your sharpest focus, and which quietly invite drift?",
      connectionContext:
        "Small numerical gaps inside a flat profile reflect normal response variation rather than real trait contrast, so context explains your habits far more clearly than ranking facets.",
    },
    c_mild_balanced: {
      eyebrow: "Context-Shaped Structure",
      headline: "How much structure do you actually need to feel clear and steady?",
      whatPatternSuggests:
        "Your responses land inside the middle range with only modest variation across facets, suggesting situational pacing rather than a rigid style.",
      everydayManifestation:
        "You may build clear routines where the payoff feels obvious while leaving lower-stakes areas delightfully informal.",
      whenAdvantageous:
        "Supports adaptable collaboration with both meticulous planners and fast improvisers.",
      whenCostly:
        "Without explicit checkpoints on ambiguous projects, quiet mismatches can develop around deadlines or level of polish.",
      reflectionQuestion:
        "Think about the last project you closed smoothly. What kind of structure actually supported you most?",
      connectionContext:
        "A modest tilt across balanced facets offers a gentle clue rather than a stark contrast; observing real weekly patterns adds much sharper clarity.",
    },

    // ── EXTRAVERSION ──────────────────────────────────────────────
    e_warm_connector: {
      eyebrow: "Warm Connector",
      headline: "You may energize rooms through warmth and approachability rather than command.",
      whatPatternSuggests:
        "Inside Extraversion, social warmth and affiliation stand noticeably higher than directive assertiveness or brisk pacing.",
      everydayManifestation:
        "You may draw quieter people into dialogue naturally, build instant rapport in new settings, and help tense discussions soften without dominating the floor.",
      whenAdvantageous:
        "Ideal for cross-team bridges, onboarding, hospitality, and collaborative environments where trust speeds up execution.",
      whenCostly:
        "When a group genuinely needs a crisp final call or explicit ownership, leaning solely on warmth can leave decisions pleasantly vague.",
      reflectionQuestion:
        "When a warm conversation wraps up, how comfortably do you step forward to name the single owner and deadline?",
      connectionContext:
        "Friendliness and gregariousness drive your Extraversion total upward while assertiveness stays measured—explaining why high Extraversion feels relational rather than commanding.",
    },
    e_assertive_driver: {
      eyebrow: "Assertive Driver",
      headline: "Your outward energy may channel into direction and tempo rather than small talk.",
      whatPatternSuggests:
        "Inside Extraversion, assertiveness and brisk activity outpace social warmth and casual affiliation.",
      everydayManifestation:
        "When discussions loop without traction, you may step forward promptly to frame options, set pace, and keep decisions moving toward concrete output.",
      whenAdvantageous:
        "Highly effective during ambiguous launches, tight turnarounds, and stalled debates requiring clear forward momentum.",
      whenCostly:
        "High tempo and direct framing can unintentionally crowd out thoughtful collaborators who need extra room to process before speaking.",
      reflectionQuestion:
        "After naming a clear direction, what emerges when you wait five quiet seconds before moving on?",
      connectionContext:
        "High assertiveness and activity elevate your Extraversion average even when casual sociability stays restrained—two very different expressions of the same domain score.",
    },
    e_quiet_commander: {
      eyebrow: "Selective Directive Presence",
      headline: "You may step forward decisively when stakes matter while valuing quiet space.",
      whatPatternSuggests:
        "Elevated assertiveness sits sharply above lower friendliness and gregariousness, describing clear leadership energy paired with deliberate social selectivity.",
      everydayManifestation:
        "You may skip prolonged group chatter effortlessly, yet take crisp ownership the moment direction becomes unclear or accountability drifts.",
      whenAdvantageous:
        "Projects calm authority and decisive clarity without relying on constant visibility or energetic performance.",
      whenCostly:
        "Because warmth cues stay understated, colleagues who rely on informal rapport may occasionally misread focus as distance.",
      reflectionQuestion:
        "Where might one brief sentence of context help others read your clarity as collaborative rather than distant?",
      connectionContext:
        "A wide gap inside Extraversion explains why a modest broad total can still include commanding decisiveness in critical moments.",
    },
    e_private_warmth: {
      eyebrow: "Depth-First Warmth",
      headline: "You may feel genuinely warm one-on-one yet drained by crowded rooms.",
      whatPatternSuggests:
        "Friendliness stands distinctly above gregariousness, indicating comfort with sincere connection in small settings alongside preference for lower crowd stimulation.",
      everydayManifestation:
        "You may host thoughtful coffee conversations or close partnerships easily while feeling ready to step away early from loud networking events.",
      whenAdvantageous:
        "Builds deep, attentive rapport and lasting trust without scattering energy across surface-level contacts.",
      whenCostly:
        "Wide visibility across large groups can lag behind the real strength of your smaller working relationships.",
      reflectionQuestion:
        "Which small-format conversation genuinely recharges you when broader group activity starts feeling loud?",
      connectionContext:
        "Comparing friendliness with gregariousness separates genuine interpersonal warmth from craving large-group energy.",
    },
    e_kinetic_catalyst: {
      eyebrow: "Kinetic Momentum",
      headline: "Brisk pace and stimulation may fuel your engagement even more than chatting.",
      whatPatternSuggests:
        "Activity level and excitement-seeking sit distinctly above interpersonal warmth, signaling energy driven by action, variety, and forward motion.",
      everydayManifestation:
        "Full schedules, dynamic sprints, and fresh challenges may keep you energized long after static desk routines turn dull.",
      whenAdvantageous:
        "Propels momentum during high-energy builds, rapid pivots, and environments that reward quick visible progress.",
      whenCostly:
        "Staying continually in motion can mask quiet fatigue or mistake busyness for meaningful leverage.",
      reflectionQuestion:
        "Which part of your week feels genuinely high-leverage versus simply fast-moving?",
      connectionContext:
        "Energy oriented toward pace and novelty behaves very differently from warmth-focused sociability even inside the same Extraversion band.",
    },
    e_uniform_high: {
      eyebrow: "Broad Outward Energy",
      headline: "Energy appears consistently across warmth, presence, and brisk tempo.",
      whatPatternSuggests:
        "All six Extraversion facets cluster near the upper band, pointing toward broad comfort in lively, interactive, fast-paced settings.",
      everydayManifestation:
        "Group collaboration, spontaneous brainstorming, and visible ownership may all come readily without feeling forced.",
      whenAdvantageous:
        "Supports rapid rapport, energetic momentum, and active stakeholder engagement.",
      whenCostly:
        "Protecting quiet uninterrupted blocks for deep solo reflection may take deliberate scheduling.",
      reflectionQuestion:
        "Where is one quiet hour this week reserved strictly for uninterrupted synthesis?",
      connectionContext:
        "Uniform upper-range facets reflect consistent outward engagement rather than a split between warmth and assertiveness.",
    },
    e_uniform_low: {
      eyebrow: "Focused Solitude",
      headline: "You may do your sharpest thinking with quiet room to step back.",
      whatPatternSuggests:
        "All six facets sit consistently in the quieter lower range, indicating preference for calm environments, selective contact, and measured pacing.",
      everydayManifestation:
        "Uninterrupted solo synthesis and concise written exchanges may feel far clearer and more restorative than back-to-back live meetings.",
      whenAdvantageous:
        "Sustains deep concentration, careful listening, and calm steadiness in reactive settings.",
      whenCostly:
        "In fast-moving teams, conclusions formed quietly can arrive after group momentum has already set a direction.",
      reflectionQuestion:
        "Where could a short three-line written note surface your view early without dominating a live room?",
      connectionContext:
        "Lower Extraversion describes stimulation preference and energy pacing—not shyness, weakness, or lack of leadership.",
    },
    e_flat_balanced: {
      eyebrow: "Evenly Balanced Energy",
      headline: "Your social and pacing habits sit evenly near the center.",
      whatPatternSuggests:
        "All six Extraversion facets sit tightly together around the midpoint without a dominant social or directive extreme.",
      everydayManifestation:
        "Depending on the room and task, you may move fluidly between active contribution and attentive quiet listening.",
      whenAdvantageous:
        "Low friction when switching roles between lively workshops and solitary execution.",
      whenCostly:
        "Rapid back-and-forth between intense meetings and solo blocks can drain focus through hidden switching costs.",
      reflectionQuestion:
        "Which single environment left you feeling clearest after your last demanding week?",
      connectionContext:
        "Minimal spread across balanced facets means situational demands shape your energy far more than fixed label rankings.",
    },
    e_mild_balanced: {
      eyebrow: "Energy Calibration",
      headline: "Which settings recharge you, and which quietly drain your focus?",
      whatPatternSuggests:
        "Your responses fall in the balanced middle range with only modest facet tilt—flexible energy across both interactive and quiet formats.",
      everydayManifestation:
        "You may enjoy collaborative momentum in purposeful bursts while valuing clear quiet stretches afterward.",
      whenAdvantageous:
        "Translates comfortably across both loud, rapid rooms and reflective working pairs.",
      whenCostly:
        "Unclear calendar boundaries can accidentally pack too much contact and too little recovery into the same day.",
      reflectionQuestion:
        "Look at your upcoming calendar: where do live dialogue and quiet focus sit cleanly separated?",
      connectionContext:
        "Modest differences inside a balanced score call for curiosity about real contexts rather than rigid labels.",
    },

    // ── AGREEABLENESS ─────────────────────────────────────────────
    a_caring_challenger: {
      eyebrow: "Caring Challenger",
      headline: "You may care deeply about people while refusing to soften hard disagreements.",
      whatPatternSuggests:
        "Altruism and sympathy stand high while cooperation stays low—meaning genuine concern for people's welfare coexists directly with willingness to challenge plans plainly.",
      everydayManifestation:
        "You may happily support teammates through real difficulty yet push back directly in a meeting when a proposal looks flawed or unfair.",
      whenAdvantageous:
        "Combines trustworthy intent with honest course-correction, catching issues before polite silence makes them expensive.",
      whenCostly:
        "People encountering your directness before sensing your underlying care can momentarily hear concern as sharp opposition.",
      reflectionQuestion:
        "Before voicing a direct critique, how might one brief line clarify the care or shared goal behind it?",
      connectionContext:
        "High concern for others paired with low compliance splits Agreeableness cleanly—explaining why a mid-range average misses both your warmth and your backbone.",
    },
    a_guarded_cooperator: {
      eyebrow: "Guarded Cooperator",
      headline: "You may cooperate smoothly on the surface while keeping trust cautious.",
      whatPatternSuggests:
        "Cooperation sits clearly above interpersonal trust, pointing toward polite, workable collaboration paired with careful verification of motives.",
      everydayManifestation:
        "Meetings stay respectful and friction stays low, yet you may quietly verify commitments and hold back full candor until reliability proves itself over time.",
      whenAdvantageous:
        "Protects both group harmony and personal judgment in unfamiliar, political, or high-stakes settings.",
      whenCostly:
        "If quiet skepticism never surfaces, teammates may assume deeper alignment than actually exists—slowing genuine trust-building.",
      reflectionQuestion:
        "What small, verifiable commitment helps you extend trust one step further with a reliable collaborator?",
      connectionContext:
        "Cooperation measures visible de-escalation while trust reflects inner baseline expectations; reading them separately explains guarded smoothness.",
    },
    a_principled_candor: {
      eyebrow: "Principled Candor",
      headline: "You may prize direct honesty even when keeping things smooth feels easier.",
      whatPatternSuggests:
        "Morality/straightforwardness sits distinctly above cooperation, signaling strong commitment to candid accuracy over diplomatic smoothing.",
      everydayManifestation:
        "You may state uncomfortable facts plainly, avoid flattering spins, and expect directness in return even when discussions turn brisk.",
      whenAdvantageous:
        "Builds durable credibility in roles requiring integrity, clear feedback, and clean accountability.",
      whenCostly:
        "Unbuffered candor can occasionally slow rapport in early relationships where tact helps difficult messages land.",
      reflectionQuestion:
        "Where does framing your honesty around shared outcomes keep every bit of accuracy while lowering defensiveness?",
      connectionContext:
        "Separating straightforwardness from compliance clarifies why a principled communicator can register low on agreeable smoothing.",
    },
    a_harmony_anchor: {
      eyebrow: "Harmony Anchor",
      headline: "You may be the steady presence that keeps difficult conversations constructive.",
      whatPatternSuggests:
        "Trust, altruism, and cooperation sit consistently high, reflecting genuine inclination toward collaborative ease and relational fairness.",
      everydayManifestation:
        "When tensions rise, you may instinctively lower the temperature, assume good intent first, and look for arrangements that protect everyone's dignity.",
      whenAdvantageous:
        "Sustains durable working trust, reduces avoidable conflict churn, and keeps collaborative networks intact.",
      whenCostly:
        "Smoothing friction quickly can absorb extra invisible load or postpone necessary boundaries until fatigue builds.",
      reflectionQuestion:
        "When you make room for everyone else's concerns, where do you reserve equal room for your own?",
      connectionContext:
        "Aligned upper-range facets reflect consistent collaborative orientation whose quiet trade-off is over-accommodation under load.",
    },
    a_skeptical_independent: {
      eyebrow: "Direct Skepticism",
      headline: "You may verify claims first and name friction plainly before nodding along.",
      whatPatternSuggests:
        "Lower trust and lower cooperation suggest comfortable skepticism toward polished assumptions and willingness to hold firm ground.",
      everydayManifestation:
        "Proposals may earn probing questions quickly, and polite pressure rarely pushes you into premature agreement.",
      whenAdvantageous:
        "Sharpens negotiation posture, stress-tests weak arguments, and resists passive groupthink.",
      whenCostly:
        "In low-trust stretches, rapid pushback can trigger defensive walls that conceal helpful collaborative context.",
      reflectionQuestion:
        "When a conversation slows down, does pausing to test good intent unlock faster clarity than bracing for pushback?",
      connectionContext:
        "Lower Agreeableness describes independent candor and cautious trust—not hostility or indifference toward colleagues.",
    },
    a_uniform_high: {
      eyebrow: "Collaborative Warmth",
      headline: "Ease, goodwill, and cooperative repair show evenly across every facet.",
      whatPatternSuggests:
        "All six Agreeableness facets cluster solidly high, indicating consistent comfort leaning into trust, modesty, and mutual accommodation.",
      everydayManifestation:
        "You may instinctively credit collaborators, listen generously, and seek win-win framing before escalating disagreement.",
      whenAdvantageous:
        "Strong foundation for trust-rich partnerships and supportive team culture.",
      whenCostly:
        "Clear personal limits and crisp dissent may require deliberate rehearsal during tight negotiations.",
      reflectionQuestion:
        "Which boundary stated kindly today prevents silent resentment later?",
      connectionContext:
        "Tightly grouped upper facets indicate cohesive collaborative habits rather than sharp internal contrasts.",
    },
    a_uniform_low: {
      eyebrow: "Candid Independence",
      headline: "Directness and independent standards stay steady across every facet.",
      whatPatternSuggests:
        "All six facets fall consistently in the lower band, favoring blunt clarity, self-reliance, and critical verification.",
      everydayManifestation:
        "Conversations center quickly on evidence and trade-offs rather than softened consensus rituals.",
      whenAdvantageous:
        "Valuable during tough evaluations, competitive negotiations, and environments needing unvarnished candor.",
      whenCostly:
        "Brief warmth or acknowledgment cues can easily be skipped, raising unnecessary interpersonal friction.",
      reflectionQuestion:
        "Which single opening phrase makes your candid critique easiest for collaborators to hear cleanly?",
      connectionContext:
        "Lower self-reported Agreeableness reflects directness and skepticism, never a deficit of ethics or decency.",
    },
    a_flat_balanced: {
      eyebrow: "Evenly Balanced Candor",
      headline: "Warmth and firmness sit evenly near the midpoint across every facet.",
      whatPatternSuggests:
        "All six Agreeableness facets cluster narrowly around the center, pointing away from extreme accommodation or relentless pushback.",
      everydayManifestation:
        "Whether you lean diplomatic or blunt likely tracks the stakes of the relationship and the clarity of the trade-off.",
      whenAdvantageous:
        "Adaptable balance that can collaborate warmly without losing healthy discernment.",
      whenCostly:
        "Without a clear situational cue, you may occasionally hesitate between smoothing over and naming the constraint.",
      reflectionQuestion:
        "What single signal tells you a disagreement deserves firmness right away rather than patience?",
      connectionContext:
        "Minimal spread signals genuine uniformity across facets—avoiding artificial claims that one facet drives the rest.",
    },
    a_mild_balanced: {
      eyebrow: "Warmth & Boundaries",
      headline: "Where do you draw the line between harmony and candor?",
      whatPatternSuggests:
        "Your responses sit inside the balanced range with gentle facet variation, blending cooperative goodwill with selective firmness.",
      everydayManifestation:
        "You may welcome easy rapport in everyday exchanges while holding firm lines when fairness or accuracy matters.",
      whenAdvantageous:
        "Helps bridge candid critics and harmony-focused collaborators without alienating either side.",
      whenCostly:
        "Emotional threads can occasionally invite small wobbles between softening too far or turning abrupt.",
      reflectionQuestion:
        "In a recent disagreement, did you lean first toward softening tension or stating the core limit plainly?",
      connectionContext:
        "Subtle differences inside a balanced range reflect situational flexibility rather than fixed extremes.",
    },

    // ── OPENNESS ──────────────────────────────────────────────────
    o_analytical_theorist: {
      eyebrow: "Analytical Theorist",
      headline: "You may crave sharp concepts far more than artistic or whimsical detours.",
      whatPatternSuggests:
        "Intellectual curiosity stands well above imagination or artistic interest, pointing toward abstract models, logical structure, and first-principles debate.",
      everydayManifestation:
        "Complex technical frameworks, dense arguments, and conceptual puzzles may absorb your focus while purely aesthetic or fanciful exploration feels secondary.",
      whenAdvantageous:
        "Ideal for diagnosing root causes, synthesizing complex systems, and testing claims rigorously.",
      whenCostly:
        "Focusing tightly on logic alone can undervalue emotional resonance, storytelling, or intuitive leaps early in design.",
      reflectionQuestion:
        "When a technically sound argument lands flat, what intuitive or human signal might it be missing?",
      connectionContext:
        "High intellect paired with grounded imagination creates a markedly different Openness profile from poetic creativity—hidden whenever broad Openness is read alone.",
    },
    o_aesthetic_imaginative: {
      eyebrow: "Imaginative Explorer",
      headline: "Vivid imagery and sensory nuance may pull you far stronger than dry theory.",
      whatPatternSuggests:
        "Imagination and artistic interests tower over abstract intellectual puzzles, describing curiosity rooted in creativity, visual texture, and lived resonance.",
      everydayManifestation:
        "Atmosphere, narrative, craft, and inventive possibility may spark immediate ideas while formal debates or rigid technical proofs feel less compelling.",
      whenAdvantageous:
        "Produces memorable creative framing, empathetic design sensibility, and fresh original expression.",
      whenCostly:
        "Exciting creative threads can drift away from rigorous stress-testing or measurable execution constraints.",
      reflectionQuestion:
        "Which vivid idea right now would grow stronger after one small, concrete feasibility test?",
      connectionContext:
        "Aesthetic and imaginative depth drives Openness upward independently of analytical intellect—showing why facet separation matters.",
    },
    o_experiential_pragmatist: {
      eyebrow: "Hands-On Experimenter",
      headline: "You may prefer learning through real variety over abstract daydreaming.",
      whatPatternSuggests:
        "Adventurousness outpaces imagination, suggesting curiosity grounded in direct lived trials, new environments, and practical variation.",
      everydayManifestation:
        "You may jump eagerly into trying a new tool, route, or role hands-on while keeping speculative theorizing brisk and brief.",
      whenAdvantageous:
        "Accelerates practical discovery through quick real-world feedback instead of endless hypotheticals.",
      whenCostly:
        "Switching methods frequently can cut short the compounding benefit of mastering one reliable approach.",
      reflectionQuestion:
        "Where would staying with one promising experiment slightly longer teach something new that novelty hides?",
      connectionContext:
        "Openness toward action and variety operates distinctly from internal fantasy or philosophical abstraction.",
    },
    o_emotional_depth: {
      eyebrow: "Reflective Attunement",
      headline: "You may attend closely to inner nuance while keeping outer routines steady.",
      whatPatternSuggests:
        "Emotionality sits markedly above adventurousness, signaling rich awareness of inner feeling and meaning paired with appreciation for familiar footing.",
      everydayManifestation:
        "Subtle mood shifts, literature, or meaningful conversations may register deeply even when you gladly keep daily travel and logistics predictable.",
      whenAdvantageous:
        "Strengthens empathetic understanding, reflective writing, and nuanced reading of interpersonal subtext.",
      whenCostly:
        "Familiar anchors can feel so comfortable that refreshing low-stakes habits rarely gets scheduled.",
      reflectionQuestion:
        "What small change in routine could invite fresh perspective without unsettling the steadiness you value?",
      connectionContext:
        "Inner emotional receptivity and appetite for external novelty are separate facets that frequently move independently.",
    },
    o_expansive_synthesizer: {
      eyebrow: "Expansive Synthesizer",
      headline: "Curiosity spans imagination, intellect, and questioning old assumptions alike.",
      whatPatternSuggests:
        "Multiple upper-range Openness facets align—pairing conceptual appetite with inventive range and openness to re-examining convention.",
      everydayManifestation:
        "Cross-disciplinary connections, fresh frameworks, and unconventional angles likely surface readily before rooms finish debating standard options.",
      whenAdvantageous:
        "Unlocks original positioning, adaptive learning, and fresh synthesis across unrelated domains.",
      whenCostly:
        "Generating compelling possibilities can outpace finishing, narrowing scope, or respecting proven legacy systems.",
      reflectionQuestion:
        "Which current idea deserves full completion before you open the next fascinating thread?",
      connectionContext:
        "Aligned curiosity across imagination, intellect, and liberalism amplifies both creative breadth and the need for deliberate closure.",
    },
    o_uniform_high: {
      eyebrow: "Wide Openness",
      headline: "Receptivity to ideas, nuance, and novelty runs evenly across every facet.",
      whatPatternSuggests:
        "All six Openness facets cluster near the upper band, combining intellectual, imaginative, emotional, and experiential curiosity.",
      everydayManifestation:
        "Exploring unfamiliar concepts, aesthetics, and frameworks feels natural across both creative and analytical work.",
      whenAdvantageous:
        "Fuels continuous learning and agile reframing when familiar playbooks stall.",
      whenCostly:
        "Routine maintenance and repetitive execution can quietly lose appeal unless anchored cleanly.",
      reflectionQuestion:
        "Which worthwhile commitment right now simply needs calm maintenance instead of reinvention?",
      connectionContext:
        "Uniform high scores reflect consistent broad curiosity without sharp internal contrast between abstract and experiential facets.",
    },
    o_uniform_low: {
      eyebrow: "Practical Continuity",
      headline: "You may anchor focus on tangible proof and dependable routines.",
      whatPatternSuggests:
        "All six Openness facets sit consistently in the lower band, favoring concrete evidence, established craft, and familiar methods.",
      everydayManifestation:
        "Clear facts, reliable procedures, and proven workflows earn faster trust than speculative detours.",
      whenAdvantageous:
        "Steadies teams chasing shiny distractions and protects operational reliability.",
      whenCostly:
        "Useful emerging approaches can be set aside before receiving a low-risk trial.",
      reflectionQuestion:
        "What small, safe experiment this week might confirm or overturn one long-held assumption?",
      connectionContext:
        "Preference for the proven and concrete reflects practical judgment—never rigidity or inability to learn.",
    },
    o_flat_balanced: {
      eyebrow: "Evenly Balanced Curiosity",
      headline: "Practical footing and fresh curiosity sit evenly near the midpoint.",
      whatPatternSuggests:
        "All six Openness facets cluster tightly together near the center, showing balanced openness across ideas, aesthetics, and routines.",
      everydayManifestation:
        "You may welcome practical improvements quickly while remaining selective about abstract detours.",
      whenAdvantageous:
        "Bridges visionary explorers and operational pragmatists cleanly.",
      whenCostly:
        "Without intentional framing, it can stay unclear when to push novelty versus protect continuity.",
      reflectionQuestion:
        "Which area of your work currently benefits from fresh questioning, and which benefits from steady continuity?",
      connectionContext:
        "Narrow facet spread indicates uniformity near the midpoint—making real situations far more informative than forced facet rankings.",
    },
    o_mild_balanced: {
      eyebrow: "Grounded Curiosity",
      headline: "Which ideas earn your curiosity, and which feel like noise?",
      whatPatternSuggests:
        "Your responses land near the middle with gentle facet tilts, pairing openness to useful novelty with appreciation for workable anchors.",
      everydayManifestation:
        "You may adopt new methods readily once their concrete payoff appears clear while staying unmoved by novelty for its own sake.",
      whenAdvantageous:
        "Filters passing hype effectively while staying ready to evolve when facts warrant.",
      whenCostly:
        "Comfortable middle habits can quietly defer experiments whose benefit only appears after trying.",
      reflectionQuestion:
        "What familiar routine stayed untouched simply because exploring an alternative felt slightly inconvenient?",
      connectionContext:
        "Mild facet variation inside a balanced Openness total offers context cues rather than dramatic polarization.",
    },

    // ── NEUROTICISM ───────────────────────────────────────────────
    n_anticipatory_sentinel: {
      eyebrow: "Anticipatory Sentinel",
      headline: "Inner vigilance may alert you to risk and scrutiny while tone stays calm.",
      whatPatternSuggests:
        "Anxiety and self-consciousness stand high while anger stays low—indicating internal alertness turned toward prevention and care rather than outward frustration.",
      everydayManifestation:
        "You may rehearse conversations thoroughly and double-check details ahead of visibility while rarely flaring up publicly when friction hits.",
      whenAdvantageous:
        "Raises preparation quality, audience awareness, and early detection of subtle pitfalls.",
      whenCostly:
        "Quiet anticipatory strain can drain energy internally even when everyone around you perceives seamless composure.",
      reflectionQuestion:
        "When an internal warning feels urgent today, is it flagging an irreversible risk or simply asking for certainty too early?",
      connectionContext:
        "High vigilance alongside low anger shows emotional sensitivity expressed internally—a pattern flattened by broad Neuroticism labels alone.",
    },
    n_friction_reactive: {
      eyebrow: "Sharp Friction Signal",
      headline: "Frustration may spark fast at unfairness even as composure holds under load.",
      whatPatternSuggests:
        "Anger registers distinctly higher than general vulnerability, signaling quick irritation toward perceived disrespect or unmet agreements without collapsing under pressure.",
      everydayManifestation:
        "Packed deadlines may feel entirely manageable, yet careless delays or unfair pushback provoke an immediate sharp reaction.",
      whenAdvantageous:
        "Quickly flags crossed boundaries and sparks decisive action when standards slip.",
      whenCostly:
        "Fast irritation can escalate minor misunderstandings before intent gets clarified.",
      reflectionQuestion:
        "When frustration spikes fast, what changes if you wait briefly before naming the constraint?",
      connectionContext:
        "Distinguishing targeted frustration from broad stress load explains why steady performers can still run hot around specific triggers.",
    },
    n_urge_pulled_strain: {
      eyebrow: "Immediate-Reward Pull",
      headline: "Short-term urges may tug hard during fatigue even without anxious worry.",
      whatPatternSuggests:
        "Immoderation sits well above anxiety, indicating susceptibility to immediate comfort or distraction under tired stretches rather than anxious rumination.",
      everydayManifestation:
        "Worry stays relatively quiet, yet late-day fatigue makes quick treats, scrolling, or tempting detours noticeably harder to postpone.",
      whenAdvantageous:
        "Signals lively responsiveness to reward and momentum when energy runs healthy.",
      whenCostly:
        "Small immediate comforts can quietly erode long-horizon goals during tiring weeks.",
      reflectionQuestion:
        "Which single environmental tweak makes delaying a tempting distraction easier when tired?",
      connectionContext:
        "Impulse pull behaves quite differently from anxious anticipation—demonstrating why Neuroticism facets should never be lumped together.",
    },
    n_load_sensitive: {
      eyebrow: "Stacked-Load Sensitivity",
      headline: "Compounding demands may feel heavier than single isolated setbacks.",
      whatPatternSuggests:
        "Vulnerability and low-mood sensitivity rise together, meaning stacked obligations and prolonged strain weigh noticeably heavier than isolated challenges.",
      everydayManifestation:
        "Single problems feel navigable, yet overlapping crises without recovery buffers quickly tax optimism and mental clarity.",
      whenAdvantageous:
        "Encourages realistic pacing and protective recovery planning before burnout silently compounds.",
      whenCostly:
        "Heavy stretches can dim appreciation for incremental wins already accomplished.",
      reflectionQuestion:
        "Which single reversible commitment can be paused or simplified whenever two demanding deadlines collide?",
      connectionContext:
        "Measuring load sensitivity alongside mood reflects strain thresholds rather than weakness or clinical condition.",
    },
    n_steady_floor: {
      eyebrow: "Steady Equanimity",
      headline: "You may hold an unusually calm floor when timelines compress.",
      whatPatternSuggests:
        "All six Neuroticism facets sit consistently low, indicating fewer self-reported stress spikes, worries, or sharp reactive swings.",
      everydayManifestation:
        "Ambiguous deadlines, blunt feedback, and sudden changes rarely rattle your baseline steadiness.",
      whenAdvantageous:
        "Offers grounding composure that helps teams triage calmly during turbulent moments.",
      whenCostly:
        "Extended calm can occasionally step past subtle warning cues or another person's quieter fatigue.",
      reflectionQuestion:
        "Which subtle signal or teammate concern deserves a second look this week even while everything feels steady?",
      connectionContext:
        "Uniform low scores reflect steady emotional reactivity in self-report—not indifference or absence of feeling.",
    },
    n_uniform_high: {
      eyebrow: "Heightened Sensitivity",
      headline: "Subtle friction, uncertainty, and load all register vividly.",
      whatPatternSuggests:
        "All six facets fall near the upper range, reflecting heightened responsiveness to stakes, evaluation, frustration, and compounding stress.",
      everydayManifestation:
        "Emerging risks, tonal shifts, and unfinished pressure points draw quick internal attention.",
      whenAdvantageous:
        "Fuels attentive preparedness, empathy for human strain, and early catching of weak assumptions.",
      whenCostly:
        "Sustained vigilance drains recovery energy unless paired with clear shutdown cues.",
      reflectionQuestion:
        "What simple end-of-day ritual helps your attention stand down once actionable steps are parked?",
      connectionContext:
        "Upper-range scores describe sensitivity and threat-scanning responsiveness—not a medical label, defect, or fixed limitation.",
    },
    n_flat_balanced: {
      eyebrow: "Evenly Balanced Reactivity",
      headline: "Emotional sensitivity sits evenly near the center without one dominant trigger.",
      whatPatternSuggests:
        "All six Neuroticism facets cluster tightly around the midpoint, signaling moderate, context-responsive reactivity.",
      everydayManifestation:
        "Brief tension appears when real stakes rise and settles back down once clarity returns.",
      whenAdvantageous:
        "Balances realism with steady recovery without swinging to persistent alarm or complacency.",
      whenCostly:
        "Quiet fatigue can accumulate gradually when busy stretches never invite a deliberate check-in.",
      reflectionQuestion:
        "Which quiet early signal usually shows up first before tiredness catches your attention?",
      connectionContext:
        "Tightly clustered mid-range scores represent normal uniform consistency—context triggers matter far more than ranking tiny differences.",
    },
    n_mild_balanced: {
      eyebrow: "Emotional Calibration",
      headline: "What helps you notice quiet strain before it piles up?",
      whatPatternSuggests:
        "Your responses sit near the balanced center with mild facet variation, pointing to situational responsiveness rather than constant calm or persistent alarm.",
      everydayManifestation:
        "Everyday pressure stays workable, while stacked demands or unclear scrutiny draw selective notice.",
      whenAdvantageous:
        "Registers realistic risk signals while keeping day-to-day steadiness intact.",
      whenCostly:
        "Moderate strain can feel easy to shrug off until overlapping demands stack unexpectedly.",
      reflectionQuestion:
        "Thinking back to your last demanding stretch, what helped you reset quickest once pressure eased?",
      connectionContext:
        "Gentle facet tilts inside the center band provide subtle clues to explore in real life, not fixed verdicts.",
    },
  },

  es: {
    // ── RESPONSABILIDAD ───────────────────────────────────────────
    c_ambition_without_structure: {
      eyebrow: "Ambición sin Estructura",
      headline: "Quizá persigas metas exigentes mientras las rutinas diarias se rezagan.",
      whatPatternSuggests:
        "Tus respuestas apuntan a un impulso mucho mayor por metas desafiantes que por sostener sistemas ordenados y repetibles. Alta ambición y orden flexible conviven fácilmente dentro de un mismo promedio medio.",
      everydayManifestation:
        "Un proyecto complejo y exigente puede absorber tu foco con soltura mientras la administración cotidiana, el orden documental o el correo quedan relegados.",
      whenAdvantageous:
        "Esta mezcla impulsa arranques ambiciosos, lanzamientos inciertos y tramos donde el avance pesa más que las listas impecables.",
      whenCostly:
        "Cuando una meta pierde novedad o se vuelve rutinaria, los cabos administrativos abiertos pueden acumularse y frenar tus propios objetivos.",
      reflectionQuestion:
        "¿Qué ocurre con tu disciplina cuando el objetivo deja de sentirse ambicioso?",
      connectionContext:
        "La orientación al logro y la autoeficacia empujan arriba mientras el orden queda mucho más bajo; leer solo el promedio oculta por qué rindes alto en retos grandes y flojeas en rutina.",
    },
    c_structure_without_urgency: {
      eyebrow: "Estructura sin Urgencia",
      headline: "Quizá sostengas sistemas ordenados sintiendo poco impulso por metas más altas.",
      whatPatternSuggests:
        "Tus respuestas favorecen organización fiable y cumplimiento responsable por encima de perseguir objetivos cada vez más exigentes.",
      everydayManifestation:
        "Puede darte satisfacción mantener procesos claros, cumplir acuerdos a tiempo y estabilizar rutinas sin sentir necesidad constante de elevar el listón.",
      whenAdvantageous:
        "Los equipos valoran esta constancia en fases operativas, control de calidad y contextos donde la fiabilidad supera la expansión apresurada.",
      whenCostly:
        "Sostener un sistema ordenado puede ocupar el primer plano e impedir preguntarse si ese proceso sigue sirviendo a tus prioridades reales.",
      reflectionQuestion:
        "¿Con qué frecuencia mantener un sistema eficaz pesa más que cuestionar si sigue sirviendo a tus objetivos?",
      connectionContext:
        "El orden y el sentido del deber sostienen tu perfil mientras la ambición de logro permanece moderada; el promedio amplio esconde la diferencia entre estabilidad organizada y empuje competitivo.",
    },
    c_cautious_perfectionism: {
      eyebrow: "Revisión Rigurosa",
      headline: "Tal vez prepares cada detalle mucho antes de sentir el plan listo para salir.",
      whatPatternSuggests:
        "Orden elevado junto con cautela deliberada sugiere preferencia por comprobar escenarios límite antes de comprometerte públicamente.",
      everydayManifestation:
        "Borradores, presupuestos o entregables suelen pasar varias rondas de verificación para reducir sorpresas antes de compartirlos.",
      whenAdvantageous:
        "Muy útil en decisiones irreversibles, revisiones técnicas y entregas complejas donde un descuido cuesta caro.",
      whenCostly:
        "En tareas reversibles y de bajo riesgo, revisar de más retrasa feedback temprano y consume energía valiosa.",
      reflectionQuestion:
        "¿Qué trabajo esperando una revisión extra ya es suficientemente reversible como para probarlo hoy?",
      connectionContext:
        "Organización y cautela se refuerzan mutuamente haciendo natural verificar a fondo incluso cuando iterar rápido resultaría más ligero.",
    },
    c_impulsive_drive: {
      eyebrow: "Impulso de Arranque Rápido",
      headline: "Quizá avances rápido hacia metas claras con menos filtros previos.",
      whatPatternSuggests:
        "Alta orientación al logro combinada con menor cautela señala preferencia por aprender arrancando y ajustando sobre la marcha.",
      everydayManifestation:
        "Ante una oportunidad clara puedes volcar energía con rapidez y pulir detalles en movimiento antes que trazar un plan exhaustivo.",
      whenAdvantageous:
        "Aporta agilidad en entornos cambiantes, prototipos rápidos y momentos donde dudar frena impulso.",
      whenCostly:
        "En compromisos difíciles de revertir, omitir una pausa breve puede generar retrabajo evitable.",
      reflectionQuestion:
        "¿Dónde una pausa de cinco minutos para revisar riesgos protegería tu velocidad en vez de frenarla?",
      connectionContext:
        "Empuje alto junto con cautela ligera produce velocidad de ejecución cuyo beneficio depende del grado de reversibilidad.",
    },
    c_duty_anchored: {
      eyebrow: "Fiabilidad por Compromiso",
      headline: "Tu constancia suele activarse con fuerza cuando alguien cuenta contigo.",
      whatPatternSuggests:
        "El sentido del deber supera claramente al orden personal o la ambición individual, señalando que las promesas concretas anclan tu esfuerzo.",
      everydayManifestation:
        "Plazos compartidos y compromisos explícitos activan ejecución precisa, mientras metas solitarias sin testigo tienden a posponerse.",
      whenAdvantageous:
        "Construye confiabilidad sólida en equipos colaborativos, clientes y alianzas de confianza.",
      whenCostly:
        "Los objetivos personales sin compromiso externo pueden quedar relegados frente a las demandas ajenas.",
      reflectionQuestion:
        "¿Qué meta personal se beneficiaría de un compromiso externo ligero en lugar de depender solo de fuerza de voluntad?",
      connectionContext:
        "Cuando el deber supera al orden o al logro, responder ante personas sostiene mejor la acción que las listas solitarias.",
    },
    c_uniform_high: {
      eyebrow: "Ejecución Consistente",
      headline: "La disciplina aparece de forma pareja entre orden, deber y cautela.",
      whatPatternSuggests:
        "Las seis facetas se ubican consistentemente en la franja alta, reflejando fiabilidad homogénea al planificar, sostener estándares y cerrar.",
      everydayManifestation:
        "Tanto en rutinas propias como en proyectos compartidos sueles estructurar pasos, cuidar detalles y cerrar pendientes.",
      whenAdvantageous:
        "Asegura ejecución serena y confiable en iniciativas largas con múltiples pasos.",
      whenCostly:
        "Incluso la constancia elevada puede estrechar el margen para experimentar, delegar borradores o descansar sin agenda.",
      reflectionQuestion:
        "¿En qué tarea reversible podrías probar esta semana una estructura más ligera para recuperar aire?",
      connectionContext:
        "Al agruparse arriba sin brechas fuertes, tu Responsabilidad expresa hábitos uniformes más que tensión interna.",
    },
    c_uniform_low: {
      eyebrow: "Flexibilidad Adaptativa",
      headline: "Tal vez prefieras ritmo ágil y ligero antes que sistemas rígidos.",
      whatPatternSuggests:
        "Las seis facetas se sitúan de manera consistente en la franja flexible baja, cómodo trabajando sin plantillas estrictas.",
      everydayManifestation:
        "Los planes suelen adaptarse sobre la marcha a prioridades inmediatas y datos nuevos.",
      whenAdvantageous:
        "Favorable en entornos cambiantes donde las reglas rígidas estorban y la improvisación aporta valor.",
      whenCostly:
        "En fases llenas de detalle, la ausencia total de soportes ligeros puede producir cierres apresurados.",
      reflectionQuestion:
        "¿Qué único recordatorio sencillo te liberaría de cargar pendientes en la mente sin sentir rigidez?",
      connectionContext:
        "Menor estructura autoinformada refleja preferencia por flexibilidad, no falta de capacidad ni compromiso.",
    },
    c_flat_balanced: {
      eyebrow: "Estructura Equilibrada",
      headline: "Tus hábitos de estructura se sitúan parejos cerca del centro sin un polo único.",
      whatPatternSuggests:
        "Las seis facetas permanecen agrupadas en un rango estrecho cerca del punto medio, sin que un rasgo sobresalga sobre los demás.",
      everydayManifestation:
        "Tu nivel de orden, exigencia o cautela suele ajustarse con naturalidad según lo que esté en juego y el entorno.",
      whenAdvantageous:
        "Permite elevar estructura en hitos complejos y relajarla al explorar ideas abiertas.",
      whenCostly:
        "Sin un hábito automático dominante, semanas ambiguas pueden oscilar entre calma laxa y cierres repentinos.",
      reflectionQuestion:
        "¿Qué situaciones concretas despiertan tu foco más nítido y cuáles invitan a la dispersión?",
      connectionContext:
        "Diferencias pequeñas en un perfil plano reflejan variación habitual de respuesta, no contrastes psicológicos reales.",
    },
    c_mild_balanced: {
      eyebrow: "Estructura según Contexto",
      headline: "¿Cuánta estructura necesitas realmente para avanzar con claridad?",
      whatPatternSuggests:
        "Tus respuestas caen en el tramo central con variación suave entre facetas, reflejando ritmo situacional más que un estilo rígido.",
      everydayManifestation:
        "Tal vez crees rutinas claras donde ves retorno directo y mantengas mayor soltura en asuntos de menor impacto.",
      whenAdvantageous:
        "Facilita colaborar tanto con perfiles muy metódicos como con improvisadores rápidos.",
      whenCostly:
        "En proyectos ambiguos sin hitos explícitos pueden surgir desajustes silenciosos sobre plazos o acabado.",
      reflectionQuestion:
        "Piensa en el último proyecto que cerraste bien: ¿qué tipo de estructura te sostuvo de verdad?",
      connectionContext:
        "Inclinaciones leves en un promedio central ofrecen pistas suaves; observar tu semana real aporta mayor precisión.",
    },

    // ── EXTRAVERSIÓN ──────────────────────────────────────────────
    e_warm_connector: {
      eyebrow: "Conector Cálido",
      headline: "Quizá energices grupos mediante cercanía y calidez más que dirigiendo el turno.",
      whatPatternSuggests:
        "Dentro de Extraversión, la cordialidad y el gusto por compartir destacan claramente frente a la asertividad directiva.",
      everydayManifestation:
        "Sueles integrar voces reservadas con naturalidad, generar sintonía rápida y suavizar tensiones sin acaparar la sala.",
      whenAdvantageous:
        "Ideal para tender puentes entre equipos, integrar personas nuevas y sostener confianza operativa.",
      whenCostly:
        "Cuando urge una decisión nítida o responsable único, apoyarse solo en la armonía puede dejar cierres difusos.",
      reflectionQuestion:
        "Al cerrar una charla cordial, ¿qué tan cómodo te resulta nombrar responsable y plazo explícitos?",
      connectionContext:
        "Cordialidad y gregarismo elevan tu Extraversión mientras la asertividad se mantiene medida: energía relacional antes que directiva.",
    },
    e_assertive_driver: {
      eyebrow: "Impulsor Asertivo",
      headline: "Tu energía externa puede canalizarse en dirección y ritmo más que en charla social.",
      whatPatternSuggests:
        "Asertividad y ritmo activo superan claramente a cordialidad y afiliación casual dentro de Extraversión.",
      everydayManifestation:
        "Cuando una discusión gira en círculos, tiendes a proponer estructura, marcar ritmo y empujar hacia resultados concretos.",
      whenAdvantageous:
        "Eficaz en arranques ambiguos, plazos ajustados y debates bloqueados que piden dirección clara.",
      whenCostly:
        "La rapidez puede dejar sin espacio a colaboradores que necesitan pausa antes de aportar su punto.",
      reflectionQuestion:
        "Tras plantear una dirección clara, ¿qué aparece si dejas cinco segundos de silencio antes de avanzar?",
      connectionContext:
        "Asertividad y actividad elevan el promedio incluso con sociabilidad contenida: dos expresiones distintas de Extraversión.",
    },
    e_quiet_commander: {
      eyebrow: "Dirección Selectiva",
      headline: "Tal vez tomes mando con firmeza cuando importa mientras cuidas tu espacio tranquilo.",
      whatPatternSuggests:
        "Asertividad elevada convive con baja cordialidad y bajo gregarismo, combinando autoridad serena con selectividad social.",
      everydayManifestation:
        "Puedes prescindir de la charla prolongada y aun así asumir mando claro apenas falta dueño o rumbo.",
      whenAdvantageous:
        "Transmite claridad y decisión sin depender de visibilidad constante.",
      whenCostly:
        "Una expresión reservada puede malinterpretarse como distancia si falta una frase breve de contexto.",
      reflectionQuestion:
        "¿Dónde una breve línea de contexto ayudaría a leer tu claridad como apoyo y no frialdad?",
      connectionContext:
        "Una brecha amplia dentro de Extraversión explica por qué un promedio contenido puede incluir liderazgo decidido.",
    },
    e_private_warmth: {
      eyebrow: "Calidez en Cercanía",
      headline: "Quizá seas muy cercano uno a uno pero los grupos grandes te drenen rápido.",
      whatPatternSuggests:
        "Cordialidad destaca sobre gregarismo: gusto sincero por el trato cercano acompañado de preferencia por baja saturación grupal.",
      everydayManifestation:
        "Disfrutas charlas profundas en pareja o grupos pequeños, aunque te apetezca salir pronto de eventos multitudinarios.",
      whenAdvantageous:
        "Genera relaciones hondas y atentas sin dispersar energía en contactos superficiales.",
      whenCostly:
        "Tu visibilidad en salas amplias puede quedar por debajo del valor real de tus vínculos cercanos.",
      reflectionQuestion:
        "¿Qué formato pequeño de conversación te recarga cuando la agenda grupal empieza a pesar?",
      connectionContext:
        "Separar cordialidad de gregarismo distingue cercanía humana genuina de búsqueda de multitudes.",
    },
    e_kinetic_catalyst: {
      eyebrow: "Impulso Cinético",
      headline: "El ritmo vivo y la variedad pueden energizarte incluso más que socializar.",
      whatPatternSuggests:
        "Nivel de actividad y búsqueda de estimulación superan a cordialidad interpersonal: motor centrado en movimiento y retos.",
      everydayManifestation:
        "Agendas dinámicas y cambios tangibles te mantienen activo mucho más que tareas estáticas repetitivas.",
      whenAdvantageous:
        "Empuja velocidad en construcciones intensas y giros rápidos que premian iniciativa visible.",
      whenCostly:
        "Estar siempre en marcha puede encubrir fatiga o confundir actividad intensa con impacto real.",
      reflectionQuestion:
        "¿Qué tramo de tu semana genera avance real frente a simple sensación de velocidad?",
      connectionContext:
        "La energía orientada a acción y novedad funciona muy distinto de la sociabilidad afectiva.",
    },
    e_uniform_high: {
      eyebrow: "Energía Externa Amplia",
      headline: "El impulso aparece parejo entre calidez, presencia y ritmo ágil.",
      whatPatternSuggests:
        "Las seis facetas se agrupan arriba, mostrando comodidad amplia en contextos interactivos y dinámicos.",
      everydayManifestation:
        "Colaborar en vivo, proponer ideas y sostener presencia visible surge con fluidez.",
      whenAdvantageous:
        "Favorece sintonía rápida, impulso colectivo y alcance interpersonal.",
      whenCostly:
        "Reservar bloques calmos de reflexión en solitario puede requerir protección consciente.",
      reflectionQuestion:
        "¿Qué hora tranquila esta semana queda protegida exclusivamente para síntesis sin interrupciones?",
      connectionContext:
        "Facetas uniformemente altas reflejan orientación extrovertida coherente sin grandes brechas internas.",
    },
    e_uniform_low: {
      eyebrow: "Profundidad Serena",
      headline: "Quizá pienses con mayor nitidez cuando tienes espacio tranquilo para pausar.",
      whatPatternSuggests:
        "Las seis facetas se agrupan abajo, expresando preferencia por entornos serenos, contacto selectivo y ritmo pausado.",
      everydayManifestation:
        "El trabajo profundo individual y las notas escritas breves resultan más claros que jornadas llenas de reuniones.",
      whenAdvantageous:
        "Favorece concentración sostenida, escucha atenta y templanza en entornos reactivos.",
      whenCostly:
        "En equipos veloces, tus conclusiones pueden llegar cuando el impulso grupal ya fijó camino.",
      reflectionQuestion:
        "¿Dónde una nota escrita de tres líneas compartiría tu postura antes de cerrarse la decisión?",
      connectionContext:
        "Baja Extraversión describe preferencia por calma y foco, nunca timidez ni falta de liderazgo.",
    },
    e_flat_balanced: {
      eyebrow: "Energía Equilibrada",
      headline: "Tus hábitos sociales y de ritmo permanecen parejos cerca del centro.",
      whatPatternSuggests:
        "Las seis facetas se mantienen en una franja estrecha central sin un polo dominante.",
      everydayManifestation:
        "Alternas entre participar activamente y escuchar en calma según pida la sala.",
      whenAdvantageous:
        "Poca fricción al transitar entre talleres colaborativos y trabajo concentrado.",
      whenCostly:
        "Saltar continuamente entre reuniones y foco profundo puede desgastar por coste de cambio.",
      reflectionQuestion:
        "¿Qué entorno te dejó con mayor claridad mental tras tu última semana intensa?",
      connectionContext:
        "Una dispersión mínima indica consistencia central; el contexto explica mucho más que ordenar diferencias pequeñas.",
    },
    e_mild_balanced: {
      eyebrow: "Calibración de Energía",
      headline: "¿Qué entornos te recargan y cuáles te agotan en silencio?",
      whatPatternSuggests:
        "Tus respuestas quedan en franja media con matices suaves: flexibilidad entre interacción y calma.",
      everydayManifestation:
        "Puedes disfrutar trabajo en vivo en ráfagas con propósito y agradecer silencio claro después.",
      whenAdvantageous:
        "Comodidad para operar tanto en salas dinámicas como en parejas reflexivas.",
      whenCostly:
        "Sin límites de agenda claros pueden mezclarse demasiado contacto y poca recuperación.",
      reflectionQuestion:
        "Mira tu próxima semana: ¿dónde quedan separados el diálogo en vivo y los bloques de silencio?",
      connectionContext:
        "Variaciones suaves dentro del centro invitan a observar contextos reales más que fijar etiquetas.",
    },

    // ── AMABILIDAD ────────────────────────────────────────────────
    a_caring_challenger: {
      eyebrow: "Crítico Cercano",
      headline: "Quizá te importe mucho el bienestar ajeno sin suavizar desacuerdos reales.",
      whatPatternSuggests:
        "Altruismo y simpatía puntúan alto mientras cooperación permanece baja: cuidado genuino por las personas junto con disposición a debatir sin rodeos.",
      everydayManifestation:
        "Puedes apoyar de verdad a un compañero en dificultad y a la vez cuestionar con franqueza un plan débil en reunión.",
      whenAdvantageous:
        "Une intención confiable con corrección honesta antes de que el silencio encarezca errores.",
      whenCostly:
        "Quien escucha tu franqueza antes de notar tu cuidado puede percibir apoyo como oposición dura.",
      reflectionQuestion:
        "Antes de dar una crítica directa, ¿qué frase breve dejaría visible el propósito compartido?",
      connectionContext:
        "Alta empatía combinada con baja complacencia divide Amabilidad en dos polos que un promedio único oculta.",
    },
    a_guarded_cooperator: {
      eyebrow: "Cooperación Cautelosa",
      headline: "Quizá colabores con fluidez mientras mantienes la confianza en observación.",
      whatPatternSuggests:
        "Cooperación supera claramente a confianza interpersonal: trato respetuoso y fluido junto con cautela ante motivos ajenos.",
      everydayManifestation:
        "Las reuniones fluyen cordiales, pero sueles verificar compromisos y reservar apertura total hasta ver constancia.",
      whenAdvantageous:
        "Protege armonía y criterio propio en entornos nuevos o políticamente sensibles.",
      whenCostly:
        "Si el escepticismo nunca se conversa, otros pueden asumir una alineación mayor a la real.",
      reflectionQuestion:
        "¿Qué pequeño acuerdo verificable te permitiría dar un paso más de confianza con alguien fiable?",
      connectionContext:
        "Cooperación mide trato visible y confianza refleja expectativa interna; leerlas aparte aclara la cautela cordial.",
    },
    a_principled_candor: {
      eyebrow: "Franqueza de Principios",
      headline: "Tal vez priorices honestidad directa incluso cuando suavizar resulta más cómodo.",
      whatPatternSuggests:
        "Rectitud y franqueza superan claramente a cooperación, reflejando apego a la claridad honesta sobre la diplomacia blanda.",
      everydayManifestation:
        "Prefieres decir verdades incómodas sin adorno y valoras el mismo trato directo aunque la conversación suba de ritmo.",
      whenAdvantageous:
        "Construye credibilidad duradera en roles de criterio claro, feedback e integridad.",
      whenCostly:
        "La franqueza sin suavizante breve puede frenar sintonía al inicio de relaciones nuevas.",
      reflectionQuestion:
        "¿Cómo enmarcar tu honestidad desde metas compartidas conservando precisión y reduciendo fricción?",
      connectionContext:
        "Distinguir rectitud de complacencia explica por qué un comunicador íntegro puede puntuar bajo en suavizar tensiones.",
    },
    a_harmony_anchor: {
      eyebrow: "Ancla de Armonía",
      headline: "Quizá seas la presencia serena que mantiene constructivas las charlas difíciles.",
      whatPatternSuggests:
        "Confianza, altruismo y cooperación se alinean arriba, señalando disposición genuina hacia el trato colaborativo y justo.",
      everydayManifestation:
        "Cuando sube la tensión, sueles bajar revoluciones, partir de buena intención y buscar acuerdos dignos.",
      whenAdvantageous:
        "Sostiene confianza duradera, baja fricción innecesaria y cuida redes de trabajo.",
      whenCostly:
        "Evitar roce rápido puede acumular carga invisible o aplazar límites necesarios.",
      reflectionQuestion:
        "Cuando abres espacio a las inquietudes ajenas, ¿dónde reservas espacio igual para las tuyas?",
      connectionContext:
        "Facetas altas alineadas reflejan colaboración sostenida cuyo intercambio silencioso es sobre-acomodarse bajo presión.",
    },
    a_skeptical_independent: {
      eyebrow: "Escepticismo Directo",
      headline: "Quizá contrastes primero cada afirmación y nombres fricciones sin rodeos.",
      whatPatternSuggests:
        "Confianza y cooperación bajas reflejan postura independiente, crítica ante supuestos pulidos y firmeza en desacuerdos.",
      everydayManifestation:
        "Las propuestas reciben preguntas directas pronto y la presión amable rara vez fuerza acuerdos prematuros.",
      whenAdvantageous:
        "Fortalece negociación, detecta argumentos débiles y evita pensamiento grupal pasivo.",
      whenCostly:
        "El escepticismo rápido puede levantar muros defensivos que ocultan contexto útil.",
      reflectionQuestion:
        "Cuando una charla se frena, ¿verificar primero buena intención destraba más rápido que ir a la réplica?",
      connectionContext:
        "Baja Amabilidad expresa franqueza independiente y cautela, nunca hostilidad ni falta de respeto.",
    },
    a_uniform_high: {
      eyebrow: "Calidez Colaborativa",
      headline: "Cercanía, buena voluntad y reparación surgen de forma pareja en cada faceta.",
      whatPatternSuggests:
        "Las seis facetas se ubican arriba, combinando confianza, modestia y cooperación constante.",
      everydayManifestation:
        "Sueles reconocer aportes, escuchar con amplitud y buscar soluciones compartidas.",
      whenAdvantageous:
        "Base sólida para alianzas de alta confianza y cultura de apoyo.",
      whenCostly:
        "Sostener límites claros en negociaciones exigentes puede requerir preparación breve.",
      reflectionQuestion:
        "¿Qué límite expresado con amabilidad hoy evita desgaste silencioso mañana?",
      connectionContext:
        "Facetas altas agrupadas indican estilo colaborativo uniforme sin brechas marcadas.",
    },
    a_uniform_low: {
      eyebrow: "Independencia Franca",
      headline: "La franqueza y el criterio propio se mantienen parejos en todas las facetas.",
      whatPatternSuggests:
        "Las seis facetas se ubican abajo, priorizando evidencia directa, autonomía y contraste riguroso.",
      everydayManifestation:
        "Las conversaciones van pronto a hechos y contrapartidas antes que a rodeos de cortesía.",
      whenAdvantageous:
        "Muy útil en evaluaciones críticas, negociaciones duras y decisiones que exigen claridad.",
      whenCostly:
        "Omitir gestos breves de escucha puede elevar fricción interpersonal innecesaria.",
      reflectionQuestion:
        "¿Qué frase inicial sencilla hace que tu crítica franca se escuche con mayor apertura?",
      connectionContext:
        "Menor Amabilidad autoinformada describe trato directo y escepticismo, nunca falta de ética.",
    },
    a_flat_balanced: {
      eyebrow: "Franqueza Equilibrada",
      headline: "Calidez y firmeza permanecen parejas cerca del centro en las seis facetas.",
      whatPatternSuggests:
        "Las seis facetas se concentran cerca del punto medio sin extremar complacencia ni confrontación.",
      everydayManifestation:
        "Alternas diplomacia y firmeza según el vínculo y lo que esté en juego.",
      whenAdvantageous:
        "Equilibrio adaptable que colabora con calidez sin perder discernimiento.",
      whenCostly:
        "Sin señal clara de contexto, puede surgir duda puntual entre ceder o fijar límite.",
      reflectionQuestion:
        "¿Qué señal te indica que un desacuerdo pide firmeza inmediata en vez de paciencia?",
      connectionContext:
        "Una brecha mínima refleja uniformidad real sin atribuir protagonismo falso a una faceta igualada.",
    },
    a_mild_balanced: {
      eyebrow: "Calidez y Límites",
      headline: "¿Dónde trazas la línea entre armonía y franqueza?",
      whatPatternSuggests:
        "Tus respuestas quedan en franja central con inclinaciones leves, mezclando cooperación con límites selectivos.",
      everydayManifestation:
        "Acompañas trato cordial en el día a día y sostienes firmeza cuando la justicia o precisión importa.",
      whenAdvantageous:
        "Puente útil entre perfiles directos y quienes cuidan la armonía grupal.",
      whenCostly:
        "En hilos cargados puede oscilar levemente entre suavizar demasiado o sonar brusco.",
      reflectionQuestion:
        "En tu último desacuerdo, ¿buscaste primero bajar tensión o nombrar el límite central?",
      connectionContext:
        "Diferencias suaves en el tramo medio señalan flexibilidad según situación.",
    },

    // ── APERTURA ──────────────────────────────────────────────────
    o_analytical_theorist: {
      eyebrow: "Teórico Analítico",
      headline: "Tal vez te atraigan los conceptos nítidos mucho más que lo artístico o fantasioso.",
      whatPatternSuggests:
        "Intelecto supera con claridad a imaginación y sensibilidad estética: curiosidad centrada en modelos lógicos y debate de primeros principios.",
      everydayManifestation:
        "Marcos complejos, argumentos rigurosos y problemas conceptuales captan tu interés más que la exploración puramente estética.",
      whenAdvantageous:
        "Sobresale al analizar causas raíz, sintetizar sistemas y someter hipótesis a prueba.",
      whenCostly:
        "Centrarse solo en lógica puede infravalorar emoción, narrativa o intuición temprana.",
      reflectionQuestion:
        "Cuando un argumento impecable no convence, ¿qué señal humana o intuitiva podría faltarle?",
      connectionContext:
        "Alto intelecto con imaginación sobria produce un perfil distinto al creativo artístico bajo la misma etiqueta de Apertura.",
    },
    o_aesthetic_imaginative: {
      eyebrow: "Explorador Imaginativo",
      headline: "Las imágenes vividas y la textura sensorial pueden atraerte más que la teoría seca.",
      whatPatternSuggests:
        "Imaginación y sensibilidad estética superan a intelecto abstracto: curiosidad anclada en creación, lenguaje visual y resonancia.",
      everydayManifestation:
        "Narrativa, estética y posibilidades creativas encienden ideas rápido mientras pruebas formales rígidas motivan menos.",
      whenAdvantageous:
        "Aporta enfoque original, sensibilidad de diseño y expresión memorable.",
      whenCostly:
        "Los hilos creativos estimulantes pueden alejarse de pruebas concretas de viabilidad.",
      reflectionQuestion:
        "¿Qué idea viva ahora ganaría fuerza tras una pequeña prueba concreta?",
      connectionContext:
        "La profundidad estética e imaginativa impulsa Apertura aparte del análisis lógico puro.",
    },
    o_experiential_pragmatist: {
      eyebrow: "Experimentador Práctico",
      headline: "Quizá prefieras aprender probando variedad real antes que teorizar largo.",
      whatPatternSuggests:
        "Aventurismo supera a imaginación: curiosidad centrada en ensayos reales, entornos nuevos y variación tangible.",
      everydayManifestation:
        "Te sumas pronto a probar herramientas o métodos en vivo manteniendo breve la especulación abstracta.",
      whenAdvantageous:
        "Acelera aprendizaje real con feedback tangible en vez de hipótesis eternas.",
      whenCostly:
        "Cambiar con frecuencia puede recortar el beneficio acumulado de dominar un método fiable.",
      reflectionQuestion:
        "¿Dónde sostener un método prometedor un poco más revelaría valor que la novedad oculta?",
      connectionContext:
        "La apertura experiencial difiere claramente de la fantasía interna o la filosofía abstracta.",
    },
    o_emotional_depth: {
      eyebrow: "Sintonía Reflexiva",
      headline: "Tal vez percibas matices internos profundos mientras conservas rutinas estables.",
      whatPatternSuggests:
        "Emocionalidad supera claramente a aventurismo: sensibilidad rica ante significados y matices junto con aprecio por lo familiar.",
      everydayManifestation:
        "Cambios sutiles de ánimo, lectura o charlas hondas te tocan profundo aunque prefieras logística diaria predecible.",
      whenAdvantageous:
        "Enriquece empatía, escritura reflexiva y lectura fina del subtexto.",
      whenCostly:
        "Las rutinas cómodas rara vez abren espacio espontáneo a pequeñas pruebas renovadoras.",
      reflectionQuestion:
        "¿Qué cambio pequeño de rutina aportaría aire fresco sin alterar la estabilidad que valoras?",
      connectionContext:
        "La receptividad emocional interna y la búsqueda externa de novedad operan por separado.",
    },
    o_expansive_synthesizer: {
      eyebrow: "Sintetizador Expansivo",
      headline: "La curiosidad cruza imaginación, intelecto y apertura a repensar normas.",
      whatPatternSuggests:
        "Varias facetas altas de Apertura coinciden, uniendo rango conceptual con disposición a cuestionar convenciones.",
      everydayManifestation:
        "Conexiones entre disciplinas distintas y marcos nuevos aparecen con facilidad antes de cerrar opciones clásicas.",
      whenAdvantageous:
        "Impulsa enfoque original, aprendizaje ágil y síntesis creativa.",
      whenCostly:
        "Abrir posibilidades interesantes puede ir más rápido que cerrar entregables o sostener procesos probados.",
      reflectionQuestion:
        "¿Qué idea actual merece cierre completo antes de abrir el siguiente hilo apasionante?",
      connectionContext:
        "Curiosidad alineada en múltiples facetas amplifica tanto amplitud como necesidad de cierre deliberado.",
    },
    o_uniform_high: {
      eyebrow: "Apertura Amplia",
      headline: "La receptividad ante ideas, matices y novedad corre pareja en cada faceta.",
      whatPatternSuggests:
        "Las seis facetas de Apertura puntúan alto de manera consistente.",
      everydayManifestation:
        "Explorar conceptos, artes y enfoques desconocidos resulta natural tanto en análisis como en creación.",
      whenAdvantageous:
        "Sostiene aprendizaje continuo y replanteo ágil cuando lo habitual se estanca.",
      whenCostly:
        "El mantenimiento rutinario puede perder atractivo sin hitos claros.",
      reflectionQuestion:
        "¿Qué compromiso valioso pide ahora calma y continuidad en vez de reinvención?",
      connectionContext:
        "Puntuaciones altas uniformes describen curiosidad amplia consistente sin brechas internas marcadas.",
    },
    o_uniform_low: {
      eyebrow: "Continuidad Práctica",
      headline: "Quizá ancles tu foco en pruebas tangibles y métodos confiables.",
      whatPatternSuggests:
        "Las seis facetas caen consistentemente en la franja baja, valorando hechos concretos y oficio probado.",
      everydayManifestation:
        "Procedimientos claros y evidencia directa ganan confianza más rápido que desvíos especulativos.",
      whenAdvantageous:
        "Estabiliza equipos distraídos por modas y resguarda fiabilidad operativa.",
      whenCostly:
        "Enfoques emergentes útiles pueden descartarse antes de una prueba breve y segura.",
      reflectionQuestion:
        "¿Qué ensayo pequeño y seguro esta semana pondría a prueba una suposición antigua?",
      connectionContext:
        "Preferir lo probado refleja criterio práctico, nunca rigidez ni rechazo al aprendizaje.",
    },
    o_flat_balanced: {
      eyebrow: "Curiosidad Equilibrada",
      headline: "Pie práctico y curiosidad fresca permanecen parejos cerca del centro.",
      whatPatternSuggests:
        "Las seis facetas permanecen agrupadas cerca del punto medio sin un polo extremo.",
      everydayManifestation:
        "Adoptas mejoras prácticas con rapidez y mantienes cautela ante desvíos abstractos.",
      whenAdvantageous:
        "Conecta bien perfiles visionarios con equipos operativos concretos.",
      whenCostly:
        "Sin criterio explícito puede dudarse cuándo innovar y cuándo conservar lo estable.",
      reflectionQuestion:
        "¿Qué frente actual gana con preguntas nuevas y cuál gana con continuidad serena?",
      connectionContext:
        "Una brecha mínima refleja uniformidad central; las situaciones reales esclarecen más que ordenar empates.",
    },
    o_mild_balanced: {
      eyebrow: "Curiosidad Anclada",
      headline: "¿Qué ideas merecen tu curiosidad y cuáles se sienten ruido?",
      whatPatternSuggests:
        "Respuestas en franja central con inclinaciones leves entre novedad útil y bases conocidas.",
      everydayManifestation:
        "Sueles adoptar cambios cuando muestran retorno claro sin perseguir novedad vacía.",
      whenAdvantageous:
        "Filtra modas pasajeras conservando disposición a evolucionar con hechos.",
      whenCostly:
        "Hábitos cómodos pueden aplazar pruebas cuyo valor solo aparece al experimentar.",
      reflectionQuestion:
        "¿Qué rutina siguió intacta solo porque explorar otra opción resultaba ligeramente incómodo?",
      connectionContext:
        "Matices suaves dentro del centro aportan pistas de contexto más que extremos fijos.",
    },

    // ── NEUROTICISMO ──────────────────────────────────────────────
    n_anticipatory_sentinel: {
      eyebrow: "Centinela Preventivo",
      headline: "Tu alerta interna vigila riesgos y escrutinio mientras el trato sigue calmo.",
      whatPatternSuggests:
        "Ansiedad y autoconciencia puntúan alto mientras irritabilidad permanece baja: vigilancia enfocada en prevenir errores más que en reaccionar con enfado.",
      everydayManifestation:
        "Preparas conversaciones a fondo y revisas detalles antes de exponerte sin levantar apenas la voz ante fricciones.",
      whenAdvantageous:
        "Eleva preparación, lectura de audiencia y detección temprana de puntos débiles.",
      whenCostly:
        "La tensión anticipatoria puede desgastar por dentro aunque desde fuera luzcas completamente sereno.",
      reflectionQuestion:
        "Cuando una alerta interna urge hoy, ¿señala riesgo irreversible o solo pide certeza temprana?",
      connectionContext:
        "Alta vigilancia con baja irritabilidad muestra sensibilidad dirigida hacia adentro, invisible en un promedio amplio.",
    },
    n_friction_reactive: {
      eyebrow: "Señal Rápida ante Fricción",
      headline: "La frustración puede encenderse rápido ante injusticias aunque toleres bien la carga.",
      whatPatternSuggests:
        "Irritabilidad destaca por encima de vulnerabilidad general: respuesta aguda ante descuidos o tratos injustos sin colapsar bajo plazos.",
      everydayManifestation:
        "Semanas apretadas se sienten manejables, pero incumplimientos evitables generan chispa inmediata.",
      whenAdvantageous:
        "Detecta límites cruzados enseguida y activa corrección decidida.",
      whenCostly:
        "Reacciones veloces pueden escalar malentendidos pequeños antes de confirmar intención.",
      reflectionQuestion:
        "Cuando sube la irritación rápido, ¿qué cambia si esperas un breve respiro antes de responder?",
      connectionContext:
        "Separar enfado puntual de carga global aclara por qué personas firmes pueden reaccionar fuerte ante detonantes específicos.",
    },
    n_urge_pulled_strain: {
      eyebrow: "Atracción por Recompensa Inmediata",
      headline: "Los impulsos inmediatos pueden tirar más bajo cansancio incluso sin ansiedad.",
      whatPatternSuggests:
        "Inmoderación supera con claridad a ansiedad: sensibilidad al alivio inmediato al agotarte más que rumiación ansiosa.",
      everydayManifestation:
        "La preocupación se mantiene baja, pero al final del día cuesta más postergar distracciones o gratificaciones rápidas.",
      whenAdvantageous:
        "Señala vitalidad y respuesta ágil al estímulo cuando la energía acompaña.",
      whenCostly:
        "Pequeñas concesiones inmediatas pueden erosionar prioridades largas en semanas cansadas.",
      reflectionQuestion:
        "¿Qué pequeño ajuste ambiental facilita postergar una distracción cuando baja tu energía?",
      connectionContext:
        "La atracción por impulso funciona distinto de la preocupación anticipatoria.",
    },
    n_load_sensitive: {
      eyebrow: "Sensibilidad a Carga Acumulada",
      headline: "Las demandas simultáneas pueden pesar más que contratiempos aislados.",
      whatPatternSuggests:
        "Vulnerabilidad y sensibilidad al desánimo suben juntas: la acumulación sostenida exige mayor recuperación.",
      everydayManifestation:
        "Retos individuales se resuelven con orden, pero varios frentes abiertos a la vez reducen claridad y ánimo.",
      whenAdvantageous:
        "Favorece ritmo sostenible y planificación preventiva de pausas antes del desgaste.",
      whenCostly:
        "Tramos largos exigentes pueden oscurecer avances reales ya conseguidos.",
      reflectionQuestion:
        "¿Qué compromiso reversible puede simplificarse cada vez que coinciden dos plazos intensos?",
      connectionContext:
        "Medir umbral ante carga describe respuesta al estrés autoinformada, nunca condición clínica.",
    },
    n_steady_floor: {
      eyebrow: "Serenidad Constante",
      headline: "Quizá sostengas una base muy serena cuando aprietan los plazos.",
      whatPatternSuggests:
        "Las seis facetas puntúan consistentemente bajo, mostrando menos alertas de estrés o sobresaltos reactivos.",
      everydayManifestation:
        "Plazos inciertos, crítica franca o giros bruscos rara vez desordenan tu calma habitual.",
      whenAdvantageous:
        "Aporta serenidad estabilizadora para priorizar con claridad en momentos tensos.",
      whenCostly:
        "La calma sostenida puede pasar por alto señales discretas de cansancio ajeno.",
      reflectionQuestion:
        "¿Qué señal sutil o inquietud de un compañero merece segunda mirada aunque todo se sienta tranquilo?",
      connectionContext:
        "Puntuaciones bajas describen menor reactividad autoinformada, no indiferencia emocional.",
    },
    n_uniform_high: {
      eyebrow: "Sensibilidad Elevada",
      headline: "Fricción sutil, incertidumbre y carga se registran con gran nitidez.",
      whatPatternSuggests:
        "Las seis facetas caen en la franja alta, reflejando respuesta viva ante riesgo, escrutinio y presión.",
      everydayManifestation:
        "Señales tempranas, cambios de tono y asuntos abiertos captan atención rápida.",
      whenAdvantageous:
        "Sustenta preparación cuidadosa y empatía ante desgaste humano.",
      whenCostly:
        "La vigilancia prolongada consume energía sin señales claras de cierre diario.",
      reflectionQuestion:
        "¿Qué ritual breve al cerrar el día ayuda a apagar la alerta una vez anotado el siguiente paso?",
      connectionContext:
        "Sensibilidad elevada describe reactividad al entorno, nunca diagnóstico ni defecto.",
    },
    n_flat_balanced: {
      eyebrow: "Reactividad Equilibrada",
      headline: "La sensibilidad emocional permanece pareja cerca del centro sin un detonante único.",
      whatPatternSuggests:
        "Las seis facetas se concentran cerca del punto medio: respuesta proporcional al contexto.",
      everydayManifestation:
        "La tensión sube ante presión real y vuelve a asentarse al recuperar claridad.",
      whenAdvantageous:
        "Equilibra realismo y recuperación sin extremos de alarma ni complacencia.",
      whenCostly:
        "El cansancio discreto puede acumularse si faltan pausas periódicas de revisión.",
      reflectionQuestion:
        "¿Qué señal temprana suele aparecer primero antes de notar fatiga abierta?",
      connectionContext:
        "Puntuaciones centrales uniformes señalan consistencia real sin diferencias artificiales entre facetas.",
    },
    n_mild_balanced: {
      eyebrow: "Calibración Emocional",
      headline: "¿Qué te ayuda a notar el desgaste silencioso antes de que se acumule?",
      whatPatternSuggests:
        "Respuestas en el centro con matices leves: sensibilidad situacional antes que calma fija o alerta continua.",
      everydayManifestation:
        "La presión cotidiana se maneja con soltura mientras picos simultáneos piden atención puntual.",
      whenAdvantageous:
        "Registra riesgos reales manteniendo serenidad diaria.",
      whenCostly:
        "La tensión moderada resulta fácil de posponer hasta que coinciden varias exigencias.",
      reflectionQuestion:
        "En tu último tramo exigente, ¿qué te ayudó a recuperar claridad más rápido?",
      connectionContext:
        "Variaciones suaves en franja media señalan pistas prácticas, no veredictos rígidos.",
    },
  },
};
