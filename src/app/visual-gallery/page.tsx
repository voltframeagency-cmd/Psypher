"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const CONCEPT_CARDS = [
  {
    id: "concept-a",
    title: "Concept A — Stockholm Minimalist Laboratory",
    theme: "Light Editorial (#FAFAF8)",
    file: "/assets/prestige/concepts/concept-a-stockholm-lab.jpg",
    application: "Assessment flow, methodology, editorial landing page, light dossier mode",
    status: "GENERATED",
  },
  {
    id: "concept-b",
    title: "Concept B — Obsidian Psychological Intelligence",
    theme: "Dark Dossier (#08080B / #0F1020)",
    file: "/assets/prestige/concepts/concept-b-obsidian-intelligence.jpg",
    application: "Premium dossier cover, dark mode report, campaign creative",
    status: "GENERATED",
  },
  {
    id: "concept-c",
    title: "Concept C — Translucent Glass & Optical Refraction",
    theme: "Interactive Prism Study",
    file: "/assets/prestige/concepts/concept-c-cognitive-refraction.jpg",
    application: "Interactive visualization framing & refraction transitions",
    status: "GENERATED",
  },
];

const PREVIEW_KIT_CARDS = [
  {
    id: "hero-light",
    title: "Landing Hero Study — Stockholm Light",
    theme: "16:9 Light Hero",
    file: "/assets/prestige/concepts/preview-hero-light-stockholm.jpg",
    note: "Right-third monolith + violet refraction with left negative space for headline.",
  },
  {
    id: "dossier-cover",
    title: "Premium Dossier Cover — Obsidian",
    theme: "Portrait 3:4 Cover",
    file: "/assets/prestige/concepts/preview-dossier-cover-obsidian.jpg",
    note: "Milled obsidian slab + brushed titanium ring + violet bevel glow.",
  },
  {
    id: "bigfive",
    title: "Big Five Motif Study — 5 Sculptures",
    theme: "16:9 Trait Family",
    file: "/assets/prestige/concepts/preview-bigfive-sculptural.jpg",
    note: "Five balanced frosted-glass and ceramic forms on warm white plinth.",
  },
  {
    id: "checkout-vault",
    title: "Dedicated Checkout Vault Study",
    theme: "16:9 Checkout Motif",
    file: "/assets/prestige/concepts/preview-checkout-vault.jpg",
    note: "Obsidian & titanium key-vessel with optical crystal seal.",
  },
];

const LOCK_CONCEPTS = [
  {
    id: "lock-l1",
    title: "L1 — Obsidian Clearance Lock",
    file: "/assets/prestige/locks/lock-l1-obsidian-alpha.webp",
    note: "Approved for Section 4. Matte veined obsidian, brushed titanium bevels, recessed #6D28D9 violet crystal keyhole.",
    badge: "Approved · Section 4",
    posClass: "-left-10 -bottom-6 w-24 h-auto",
  },
  {
    id: "lock-l2",
    title: "L2 — Cognitive Vault",
    file: "/assets/prestige/locks/lock-l2-vault-alpha.webp",
    note: "Swiss-horology concentric obsidian & titanium rings surrounding a recessed luminous violet cube.",
    badge: "Reserved · Checkout Eval",
    posClass: "-left-10 -bottom-6 w-28 h-auto",
  },
  {
    id: "lock-l3",
    title: "L3 — Optical Seal",
    file: "/assets/prestige/locks/lock-l3-optical-seal-alpha.webp",
    note: "Smoked-crystal octagonal security seal with suspended violet refractive core.",
    badge: "Reserved · Identity/Report",
    posClass: "-left-10 -bottom-6 w-28 h-auto",
  },
];

const EXISTING_PRESTIGE = [
  {
    title: "Authority Monolith",
    file: "/assets/prestige/moment-authority-monolith.jpg",
  },
  {
    title: "Dossier Vault",
    file: "/assets/prestige/moment-dossier-vault.jpg",
  },
  {
    title: "Signature Emblem",
    file: "/assets/prestige/moment-signature-emblem.jpg",
  },
];

const LAYER_ARCHITECTURE = [
  { layer: "01", name: "Background Atmosphere", tech: "CSS / WebGL gradient field (#FAFAF8 or #08080B)" },
  { layer: "02", name: "Central Sculpture", tech: "Pre-generated Nano Banana master (WebP/AVIF derivative)" },
  { layer: "03", name: "Internal Geometry", tech: "Crisp SVG / Canvas exact psychometric shapes" },
  { layer: "04", name: "Optical Refraction", tech: "Controlled #6D28D9 violet rim light (no heavy neon blur)" },
  { layer: "05", name: "Measured Data Layer", tech: "Pure code-driven radar, notch bars, uncertainty bands" },
  { layer: "06", name: "Motion & Reduced Motion", tech: "GSAP subtle parallax; static fallback for prefers-reduced-motion" },
];

export default function VisualGalleryPage() {
  const [dark, setDark] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});

  return (
    <main
      className={`min-h-screen px-6 py-12 md:px-14 md:py-16 transition-colors ${
        dark ? "bg-[#08080B] text-[#FAFAF8]" : "bg-[#FAFAF8] text-[#08080B]"
      }`}
    >
      <div className="max-w-7xl mx-auto space-y-16">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-current/10 pb-8">
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-[#6D28D9]">
              Psypher // Internal Visual Review Gallery (Noindex)
            </p>
            <h1 className="font-serif text-4xl md:text-6xl font-normal tracking-tight">
              Dual-Theme Art Direction
            </h1>
            <p className="text-sm opacity-70 max-w-2xl leading-relaxed">
              Comparison board for Concept A (Stockholm Minimalist Laboratory), Concept B (Obsidian
              Psychological Intelligence), and Concept C (Optical Refraction). Expressive renders are
              strictly separated from code-driven psychometric charts.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="px-4 py-2 rounded-full border border-current/20 font-mono text-[10px] uppercase tracking-widest cursor-pointer hover:border-[#6D28D9]"
            >
              Theme: {dark ? "Obsidian Dark" : "Stockholm Light"}
            </button>
            <button
              type="button"
              onClick={() => setReducedMotion((m) => !m)}
              className="px-4 py-2 rounded-full border border-current/20 font-mono text-[10px] uppercase tracking-widest cursor-pointer hover:border-[#6D28D9]"
            >
              Motion: {reducedMotion ? "Reduced (Static)" : "Standard"}
            </button>
            <Link
              href="/report?demo=true"
              className="px-4 py-2 rounded-full bg-[#6D28D9] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-violet-700"
            >
              Sample Dossier
            </Link>
          </div>
        </header>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            01 // Primary Art-Direction Concepts
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CONCEPT_CARDS.map((card) => (
              <div
                key={card.id}
                className={`rounded-2xl overflow-hidden border ${
                  dark ? "border-white/10 bg-[#0F1020]/60" : "border-black/10 bg-white"
                } flex flex-col`}
              >
                <div className="relative aspect-video bg-black/5 overflow-hidden">
                  {missingImages[card.id] ? (
                    <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                      <p className="font-mono text-[11px] uppercase tracking-widest opacity-60">
                        Pending generation / capacity retry ({card.id})
                      </p>
                    </div>
                  ) : (
                    <Image
                      src={card.file}
                      alt={card.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      onError={() =>
                        setMissingImages((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className={`object-cover ${
                        reducedMotion ? "" : "transition-transform duration-700 hover:scale-[1.03]"
                      }`}
                    />
                  )}
                </div>
                <div className="p-6 space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6D28D9]">
                    {card.theme}
                  </p>
                  <h3 className="font-serif text-xl">{card.title}</h3>
                  <p className="text-xs opacity-70 leading-relaxed">{card.application}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            02 // Wave 2 Art-Direction Preview Kit (Nano Banana 3)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PREVIEW_KIT_CARDS.map((card) => (
              <div
                key={card.id}
                className={`rounded-2xl overflow-hidden border ${
                  dark ? "border-white/10 bg-[#0F1020]/60" : "border-black/10 bg-white"
                } flex flex-col`}
              >
                <div className="relative aspect-[16/10] bg-black/5 overflow-hidden">
                  <Image
                    src={card.file}
                    alt={card.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className={`object-cover ${
                      reducedMotion ? "" : "transition-transform duration-700 hover:scale-[1.03]"
                    }`}
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6D28D9]">
                    {card.theme}
                  </p>
                  <h3 className="font-serif text-lg">{card.title}</h3>
                  <p className="text-xs opacity-70">{card.note}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest opacity-55">
            Note: preview-shadow-attach-sculptural hit HTTP 503 UNAVAILABLE on gemini-nano-banana-3 and is queued for retry.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            03 // Section 4 Security Artifact Redesign (Transparent WebP Alpha)
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {LOCK_CONCEPTS.map((lock) => (
              <div
                key={lock.id}
                className={`rounded-2xl overflow-hidden border ${
                  dark ? "border-white/10 bg-[#0F1020]/60" : "border-black/10 bg-white"
                } flex flex-col`}
              >
                <div className="grid grid-cols-2">
                  <div className="relative h-56 bg-[#0F0F0F] flex items-center justify-center p-4">
                    <Image
                      src={lock.file}
                      alt={`${lock.title} on dark background`}
                      width={200}
                      height={200}
                      className="max-h-44 w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                  <div className="relative h-56 bg-[#FAFAF8] flex items-center justify-center p-4 border-l border-black/10">
                    <Image
                      src={lock.file}
                      alt={`${lock.title} on light background`}
                      width={200}
                      height={200}
                      className="max-h-44 w-auto object-contain drop-shadow-[0_10px_18px_rgba(15,16,32,0.16)]"
                    />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-lg">{lock.title}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider bg-[#6D28D9]/15 text-[#6D28D9]">
                      {lock.badge}
                    </span>
                  </div>
                  <p className="text-xs opacity-70 leading-relaxed">{lock.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            03B // In-Component Section 4 Application Preview (L1 vs L2 vs L3)
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2 pb-6">
            {LOCK_CONCEPTS.map((lock) => (
              <div key={`${lock.id}-ctx`} className="space-y-3">
                <div className="relative rounded-2xl bg-[#0F0F0F] p-6 pt-6 pb-8 border border-white/10 overflow-visible">
                  <div className="relative rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4 shadow-2xl">
                    <div className="flex items-center justify-between text-[9px] font-mono tracking-widest uppercase text-purple-300">
                      <span>SAMPLE #PZ-8274</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
                        BFI-2-S
                      </span>
                    </div>
                    <div className="space-y-1.5 text-[11px] font-mono text-zinc-300">
                      <div className="flex justify-between"><span>Openness</span><span className="text-white">92%</span></div>
                      <div className="flex justify-between"><span>Extraversion</span><span className="text-white">92%</span></div>
                      <div className="flex justify-between"><span>Agreeableness</span><span className="text-white">29%</span></div>
                    </div>
                    <p className="text-[10px] text-zinc-500 pl-20 leading-relaxed blur-[0.8px] select-none">
                      Full dossier includes attachment blueprint, values estimate, and practical plays.
                    </p>
                    <div className="flex justify-end pt-1">
                      <span className="px-3 py-1 rounded-full bg-[#0A0A0D] border border-white/15 text-[9px] font-mono uppercase tracking-wider text-purple-300">
                        Inspect Sample
                      </span>
                    </div>
                    <Image
                      src={lock.file}
                      alt={`${lock.title} mounted in Section 4 card`}
                      width={160}
                      height={160}
                      className={`pointer-events-none absolute object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] ${lock.posClass}`}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between px-1">
                  <span className="font-serif text-base">{lock.title}</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#6D28D9]">
                    {lock.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            04 // Existing Prestige Assets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXISTING_PRESTIGE.map((asset) => (
              <div
                key={asset.file}
                className={`rounded-2xl overflow-hidden border ${
                  dark ? "border-white/10 bg-[#0F1020]/60" : "border-black/10 bg-white"
                }`}
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={asset.file}
                    alt={asset.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="font-mono text-[11px] uppercase tracking-widest">{asset.title}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">
            03 // Layer Separation Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LAYER_ARCHITECTURE.map((item) => (
              <div
                key={item.layer}
                className={`p-5 rounded-xl border ${
                  dark ? "border-white/10 bg-white/[0.02]" : "border-black/10 bg-white"
                } space-y-1.5`}
              >
                <p className="font-mono text-[10px] text-[#6D28D9]">LAYER_{item.layer}</p>
                <h3 className="text-sm font-semibold">{item.name}</h3>
                <p className="text-xs opacity-70">{item.tech}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
