/**
 * Deterministic Curated Sculpture Selector (Wave 5 Pilot)
 *
 * Pure, zero-runtime-cost, zero-PII selection engine matching each
 * IPIP-NEO-120 profile to its pre-generated curated sculpture library.
 *
 * Asset provenance is explicitly tracked per entry:
 *  - bespoke_nb3_wave5: 11 bespoke Wave 5 Nano Banana 3 renders
 *  - derived_tension_grade_pending_nb3_regen: 2 optical/tension-graded variants
 *    pending 1:1 bespoke NB3 regeneration after quota reset
 *  - curated_prestige_nb3_reuse_pending_bespoke: 2 existing verified Psypher
 *    prestige NB3 renders reused as interim chapter plates
 */

import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";

export type SculptureAssetOrigin =
  | "bespoke_nb3_wave5"
  | "derived_tension_grade_pending_nb3_regen"
  | "curated_prestige_nb3_reuse_pending_bespoke";

export type BigFiveDomainId =
  | "OPENNESS"
  | "CONSCIENTIOUSNESS"
  | "EXTRAVERSION"
  | "AGREEABLENESS"
  | "NEUROTICISM";

export type ChapterPlateKey =
  | "architecture"
  | "contradictions"
  | "pressure"
  | "relationships"
  | "development";

export interface SculptureEntry {
  id: string;
  src: string;
  materialEn: string;
  materialEs: string;
  motifEn: string;
  motifEs: string;
  altEn: string;
  altEs: string;
  aspect: "square" | "wide";
  assetOrigin: SculptureAssetOrigin;
}

export const SCULPTURE_CATALOG: Record<string, SculptureEntry> = {
  // 5 Bespoke Big Five Dimension Sculptures
  "dim-openness": {
    id: "dim-openness",
    src: "/assets/sculptures/dimensions/openness-crystal.webp",
    materialEn: "Optical Crystal · Obsidian Plinth",
    materialEs: "Cristal Óptico · Base de Obsidiana",
    motifEn: "Refracting Multidimensional Prism",
    motifEs: "Prisma Multidimensional Refractivo",
    altEn: "Precision-cut optical crystal prism refracting subtle violet light on a matte obsidian plinth",
    altEs: "Prisma de cristal óptico tallado con refracción violeta sutil sobre base de obsidiana mate",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "dim-conscientiousness": {
    id: "dim-conscientiousness",
    src: "/assets/sculptures/dimensions/conscientiousness-titanium.webp",
    materialEn: "Brushed Dark Titanium · Violet Seam",
    materialEs: "Titanio Oscuro Cepillado · Junta Violeta",
    motifEn: "Interlocking Architectural Equilibrium",
    motifEs: "Equilibrio Arquitectónico Ensamblado",
    altEn: "Interlocking brushed dark titanium architectural blocks with a subtle violet optical seam on obsidian",
    altEs: "Bloques arquitectónicos de titanio cepillado ensamblados con junta óptica violeta sobre obsidiana",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "dim-extraversion": {
    id: "dim-extraversion",
    src: "/assets/sculptures/dimensions/extraversion-aluminium.webp",
    materialEn: "Polished Silver Aluminium · Obsidian Core",
    materialEs: "Aluminio Pulido · Núcleo de Obsidiana",
    motifEn: "Expanding Radial Geometry",
    motifEs: "Geometría Radial Expansiva",
    altEn: "Radial concentric polished silver aluminium blades radiating outward from a dark obsidian core",
    altEs: "Láminas concéntricas radiales de aluminio pulido expandiéndose desde un núcleo de obsidiana",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "dim-agreeableness": {
    id: "dim-agreeableness",
    src: "/assets/sculptures/dimensions/agreeableness-ceramic.webp",
    materialEn: "Warm Porcelain & Travertine Ceramic",
    materialEs: "Porcelana Cálida y Cerámica Travertino",
    motifEn: "Interconnected Cradling Arcs",
    motifEs: "Arcos Interconectados en Equilibrio",
    altEn: "Interconnected matte off-white porcelain and travertine ceramic arcs cradling on a dark plinth",
    altEs: "Arcos mate de porcelana marfil y cerámica travertino entrelazados sobre base oscura",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "dim-neuroticism": {
    id: "dim-neuroticism",
    src: "/assets/sculptures/dimensions/neuroticism-smoked-glass.webp",
    materialEn: "Smoked Translucent Glass · Obsidian",
    materialEs: "Vidrio Ahumado Translúcido · Obsidiana",
    motifEn: "Suspended Concentric Rings",
    motifEs: "Anillos Concéntricos Suspendidos",
    altEn: "Suspended concentric smoked glass rings with hairline violet optical edge refraction",
    altEs: "Anillos concéntricos de vidrio ahumado suspendidos con refracción óptica violeta sutil",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },

  // 5 Paired Overextension / Hidden Cost Sculptures
  "cost-openness": {
    id: "cost-openness",
    src: "/assets/sculptures/overextension/openness-overextended.webp",
    materialEn: "Fractured Optical Crystal Shards",
    materialEs: "Fragmentos de Cristal Óptico Dispersos",
    motifEn: "Scattered Multi-Directional Caustics",
    motifEs: "Cáusticas Dispersas Multidireccionales",
    altEn: "Optical crystal prism splayed into hovering angular shards casting overlapping violet shadows",
    altEs: "Prisma óptico desplegado en fragmentos angulares suspendidos con sombras violetas superpuestas",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "cost-conscientiousness": {
    id: "cost-conscientiousness",
    src: "/assets/sculptures/overextension/conscientiousness-overextended.webp",
    materialEn: "Compressed Brushed Titanium",
    materialEs: "Titanio Cepillado Bajo Compresión",
    motifEn: "Clamped Seam Under Tension",
    motifEs: "Junta Sometida a Tensión Mecánica",
    altEn: "Brushed dark titanium blocks compressed flush around a taut violet optical seam under tension",
    altEs: "Bloques de titanio cepillado comprimidos en torno a una línea óptica violeta bajo tensión",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "cost-extraversion": {
    id: "cost-extraversion",
    src: "/assets/sculptures/overextension/extraversion-overextended.webp",
    materialEn: "Over-Flared Brushed Aluminium",
    materialEs: "Aluminio Extendido al Límite",
    motifEn: "Hollow Core · Extended Outer Tips",
    motifEs: "Núcleo Expuesto · Puntas Extendidas",
    altEn: "Radial aluminium blades flared widely outward around an exposed hollow dark core with violet tips",
    altEs: "Láminas radiales de aluminio extendidas hacia afuera alrededor de un núcleo vacío oscuro",
    aspect: "square",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "cost-agreeableness": {
    id: "cost-agreeableness",
    src: "/assets/sculptures/overextension/agreeableness-overextended.webp",
    materialEn: "Compressed Ceramic · Optical Tension Seam",
    materialEs: "Cerámica Comprimida · Línea de Tensión",
    motifEn: "Held Inward Weight · Unspoken Seam",
    motifEs: "Peso Contenido · Límite Silencioso",
    altEn: "Warm ceramic interlocking arcs graded under compressed contrast with a hairline violet tension seam",
    altEs: "Arcos cerámicos entrelazados bajo contraste comprimido con fina línea óptica violeta",
    aspect: "square",
    assetOrigin: "derived_tension_grade_pending_nb3_regen",
  },
  "cost-neuroticism": {
    id: "cost-neuroticism",
    src: "/assets/sculptures/overextension/neuroticism-overextended.webp",
    materialEn: "Tensioned Smoked Glass Rings",
    materialEs: "Anillos de Vidrio Ahumado Tensados",
    motifEn: "Horizontal Optical Scanline",
    motifEs: "Línea Óptica de Alerta Horizontal",
    altEn: "Smoked translucent glass concentric rings crossed by a taut horizontal violet optical beam",
    altEs: "Anillos de vidrio ahumado atravesados por una fina línea horizontal violeta de tensión",
    aspect: "square",
    assetOrigin: "derived_tension_grade_pending_nb3_regen",
  },

  // 5 Key 16:9 Chapter Plates
  "ch-architecture": {
    id: "ch-architecture",
    src: "/assets/sculptures/chapters/ch-architecture.webp",
    materialEn: "Obsidian, Titanium & Optical Crystal",
    materialEs: "Obsidiana, Titanio y Cristal Óptico",
    motifEn: "Exploded-View Architectural Monolith",
    motifEs: "Monolito Arquitectónico en Vista Desglosada",
    altEn: "Exploded-view vertical monolith of obsidian stone, titanium plates, and a crystal core",
    altEs: "Monolito vertical desglosado en capas de obsidiana, titanio y núcleo de cristal óptico",
    aspect: "wide",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "ch-contradictions": {
    id: "ch-contradictions",
    src: "/assets/sculptures/chapters/ch-contradictions.webp",
    materialEn: "Obsidian Stone × Optical Crystal",
    materialEs: "Obsidiana × Cristal Óptico",
    motifEn: "Opposing Polyhedra in Equilibrium",
    motifEs: "Poliedros Opuestos en Tensión",
    altEn: "Opposing obsidian and optical crystal polyhedra hovering over a plinth bridged by a violet arc",
    altEs: "Poliedros de obsidiana y cristal óptico suspendidos y unidos por un arco violeta sutil",
    aspect: "wide",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "ch-pressure": {
    id: "ch-pressure",
    src: "/assets/sculptures/chapters/ch-pressure.webp",
    materialEn: "Brushed Titanium Cantilever · Smoked Glass",
    materialEs: "Titanio Cepillado en Voladizo · Vidrio Ahumado",
    motifEn: "Disciplined Load Bearing",
    motifEs: "Carga Estructural Sostenida",
    altEn: "Horizontal brushed titanium beams resting above smoked glass with a quiet violet stress line",
    altEs: "Vigas horizontales de titanio sobre vidrio ahumado con línea violeta de tensión controlada",
    aspect: "wide",
    assetOrigin: "bespoke_nb3_wave5",
  },
  "ch-relationships": {
    id: "ch-relationships",
    src: "/assets/sculptures/chapters/ch-relationships.webp",
    materialEn: "Refracted Optical Vessel · Stockholm Light",
    materialEs: "Vasija Óptica Refractiva · Luz Estocolmo",
    motifEn: "Relational Perspective & Refraction",
    motifEs: "Perspectiva Relacional y Refracción",
    altEn: "Faceted translucent crystal vessel casting warm prismatic light across a pale stone plinth",
    altEs: "Vasija facetada de cristal translúcido proyectando luz prismática sobre base clara",
    aspect: "wide",
    assetOrigin: "curated_prestige_nb3_reuse_pending_bespoke",
  },
  "ch-development": {
    id: "ch-development",
    src: "/assets/sculptures/chapters/ch-development.webp",
    materialEn: "Frosted Hexagonal Optical Monolith",
    materialEs: "Monolito Hexagonal Óptico Esmerilado",
    motifEn: "Structured Practice & Precision",
    motifEs: "Práctica Estructurada y Precisión",
    altEn: "Frosted dark hexagonal glass monolith with an internal violet optical line on an obsidian plinth",
    altEs: "Monolito hexagonal de vidrio oscuro esmerilado con línea óptica violeta interior",
    aspect: "wide",
    assetOrigin: "curated_prestige_nb3_reuse_pending_bespoke",
  },
};

export interface PairedDomainVisual {
  domainId: BigFiveDomainId;
  strengthAsset: string;
  overextendedAsset: string;
  materialEn: string;
  materialEs: string;
  strengthAltEn: string;
  strengthAltEs: string;
  overextendedAltEn: string;
  overextendedAltEs: string;
  strengthOrigin: SculptureAssetOrigin;
  overextendedOrigin: SculptureAssetOrigin;
}

export interface Neo120DossierVisuals {
  dominantDomainId: BigFiveDomainId | "BALANCED";
  coverSculpture: SculptureEntry;
  materialComposition: string;
  motifLabel: string;
  hiddenCostVisuals: Record<BigFiveDomainId, PairedDomainVisual>;
  chapterPlates: Record<ChapterPlateKey, SculptureEntry>;
}

const DOMAIN_TO_KEY: Record<BigFiveDomainId, string> = {
  OPENNESS: "dim-openness",
  CONSCIENTIOUSNESS: "dim-conscientiousness",
  EXTRAVERSION: "dim-extraversion",
  AGREEABLENESS: "dim-agreeableness",
  NEUROTICISM: "dim-neuroticism",
};

const COST_TO_KEY: Record<BigFiveDomainId, string> = {
  OPENNESS: "cost-openness",
  CONSCIENTIOUSNESS: "cost-conscientiousness",
  EXTRAVERSION: "cost-extraversion",
  AGREEABLENESS: "cost-agreeableness",
  NEUROTICISM: "cost-neuroticism",
};

const TIE_BREAK_ORDER: BigFiveDomainId[] = [
  "EXTRAVERSION",
  "OPENNESS",
  "CONSCIENTIOUSNESS",
  "AGREEABLENESS",
  "NEUROTICISM",
];

export function selectDossierVisuals(
  domainScores: Array<{ domainId: string; score: number | null }>,
  locale: Neo120Locale = "en"
): Neo120DossierVisuals {
  const scored = TIE_BREAK_ORDER.map((id) => ({
    domainId: id,
    score: domainScores.find((d) => d.domainId === id)?.score ?? null,
  })).filter((d): d is { domainId: BigFiveDomainId; score: number } => d.score !== null);

  const isTightlyBalanced =
    scored.length === 5 && scored.every((d) => d.score >= 42 && d.score <= 58);

  let dominantDomainId: BigFiveDomainId | "BALANCED" = "BALANCED";
  let coverSculpture = SCULPTURE_CATALOG["ch-architecture"];
  let materialComposition =
    locale === "es"
      ? "Obsidiana, Titanio y Cristal Óptico · Equilibrio Calibrado"
      : "Obsidian, Titanium & Optical Crystal · Calibrated Equilibrium";

  if (!isTightlyBalanced && scored.length > 0) {
    const ranked = [...scored].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return TIE_BREAK_ORDER.indexOf(a.domainId) - TIE_BREAK_ORDER.indexOf(b.domainId);
    });
    const top = ranked[0];
    const second = ranked[1];
    dominantDomainId = top.domainId;
    coverSculpture = SCULPTURE_CATALOG[DOMAIN_TO_KEY[top.domainId]];

    const topMat = locale === "es" ? coverSculpture.materialEs : coverSculpture.materialEn;
    if (second && top.score - second.score <= 6) {
      const secEntry = SCULPTURE_CATALOG[DOMAIN_TO_KEY[second.domainId]];
      const secShort = (locale === "es" ? secEntry.materialEs : secEntry.materialEn).split(" · ")[0];
      materialComposition = `${topMat.split(" · ")[0]} × ${secShort}`;
    } else {
      materialComposition = topMat;
    }
  }

  const hiddenCostVisuals = {} as Record<BigFiveDomainId, PairedDomainVisual>;
  for (const id of TIE_BREAK_ORDER) {
    const dim = SCULPTURE_CATALOG[DOMAIN_TO_KEY[id]];
    const cost = SCULPTURE_CATALOG[COST_TO_KEY[id]];
    hiddenCostVisuals[id] = {
      domainId: id,
      strengthAsset: dim.src,
      overextendedAsset: cost.src,
      materialEn: dim.materialEn,
      materialEs: dim.materialEs,
      strengthAltEn: dim.altEn,
      strengthAltEs: dim.altEs,
      overextendedAltEn: cost.altEn,
      overextendedAltEs: cost.altEs,
      strengthOrigin: dim.assetOrigin,
      overextendedOrigin: cost.assetOrigin,
    };
  }

  return {
    dominantDomainId,
    coverSculpture,
    materialComposition,
    motifLabel: locale === "es" ? coverSculpture.motifEs : coverSculpture.motifEn,
    hiddenCostVisuals,
    chapterPlates: {
      architecture: SCULPTURE_CATALOG["ch-architecture"],
      contradictions: SCULPTURE_CATALOG["ch-contradictions"],
      pressure: SCULPTURE_CATALOG["ch-pressure"],
      relationships: SCULPTURE_CATALOG["ch-relationships"],
      development: SCULPTURE_CATALOG["ch-development"],
    },
  };
}
