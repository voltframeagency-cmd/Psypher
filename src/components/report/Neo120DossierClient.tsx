"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Printer, Sun, Moon, ShieldCheck, Share2 } from "lucide-react";
import {
  SYNTHETIC_NEO120_PERSONAS,
  buildPersonaNeo120Report,
  type SyntheticNeo120Persona,
} from "@/lib/psychology/modular/neo120-report";

export default function Neo120DossierClient() {
  const [personaId, setPersonaId] =
    useState<SyntheticNeo120Persona["id"]>("warm-connector");
  const [theme, setTheme] = useState<"obsidian" | "stockholm">("obsidian");
  const [expandedDomain, setExpandedDomain] = useState<string>("EXTRAVERSION");
  const [showEvidenceId, setShowEvidenceId] = useState<string | null>(null);

  const { persona, report } = useMemo(
    () => buildPersonaNeo120Report(personaId, "en"),
    [personaId]
  );

  const isLight = theme === "stockholm";

  const surface = isLight
    ? "bg-[#FAFAF8] text-[#0F1020]"
    : "bg-[#08080B] text-[#FAFAF8]";
  const card = isLight
    ? "bg-white text-[#0F1020] border-[#E4E1EE] shadow-sm transition-colors duration-150"
    : "bg-[#0F1016] text-[#FAFAF8] border-white/10 transition-colors duration-150";
  const subtleText = isLight ? "text-zinc-600" : "text-zinc-400";
  const chip = isLight
    ? "bg-[#F3F0FA] text-[#5B21B6] border-[#DDD6FE]"
    : "bg-violet-500/10 text-violet-200 border-violet-400/25";

  return (
    <main className={`min-h-screen transition-colors duration-150 ${surface} px-4 sm:px-6 md:px-10 py-10 print:bg-white print:text-black`}>
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Top Control Bar */}
        <header className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${isLight ? "border-zinc-200" : "border-white/10"} pb-6 print:hidden`}>
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#7C3AED]">
              Psypher Deep // Experimental 30-Facet IPIP-NEO-120 Preview
            </p>
            <p className={`text-xs ${subtleText}`}>
              Synthetic demonstration fixtures only · Public-domain Johnson (2014) items · Non-normative 0–100 scale
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "obsidian" ? "stockholm" : "obsidian"))}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${isLight ? "border-zinc-300 bg-white text-[#0F1020]" : "border-white/15 bg-white/5 text-[#FAFAF8]"}`}
              data-testid="theme-toggle-btn"
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {isLight ? "Obsidian" : "Stockholm"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${isLight ? "border-zinc-300 bg-white text-[#0F1020]" : "border-white/15 bg-white/5 text-[#FAFAF8]"}`}
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <Link
              href="/report?demo=true"
              className="px-4 py-2 rounded-full bg-[#6D28D9] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#5B21B6]"
            >
              54-Item Sample
            </Link>
          </div>
        </header>

        {/* Persona Switcher */}
        <section className="space-y-3 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
              Inspect 3 Synthetic Personas (Person A &amp; B share identical 79% Extraversion)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SYNTHETIC_NEO120_PERSONAS.map((p) => {
              const active = p.id === personaId;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`persona-btn-${p.id}`}
                  onClick={() => {
                    setPersonaId(p.id);
                    setExpandedDomain("EXTRAVERSION");
                  }}
                  className={`text-left rounded-2xl border p-4 transition-colors duration-150 cursor-pointer ${
                    active
                      ? isLight
                        ? "border-[#6D28D9] bg-[#F5F2FC] text-[#0F1020]"
                        : "border-violet-400 bg-violet-500/12 text-[#FAFAF8]"
                      : isLight
                        ? "border-zinc-200 bg-white text-[#0F1020] hover:border-violet-300"
                        : "border-white/10 bg-[#0F1016] text-[#FAFAF8] hover:border-white/25"
                  }`}
                >
                  <div className="text-sm font-semibold">{p.label}</div>
                  <div className={`text-[11px] mt-1 ${subtleText}`}>{p.tagline}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Personalized Executive Cover */}
        <section
          className={`rounded-3xl border p-7 sm:p-10 space-y-6 ${card}`}
          data-testid="deep-dossier-cover"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest ${chip}`}>
              <ShieldCheck className="w-3 h-3" />
              Synthetic IPIP-NEO-120 · {report.reportVersion}
            </span>
            <span className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest ${isLight ? "border-zinc-200 text-zinc-600" : "border-white/10 text-zinc-400"}`}>
              Digest: {report.reproducibilityDigest}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight">
              {persona.label}
            </h1>
            <p className={`text-base sm:text-lg leading-relaxed max-w-3xl ${subtleText}`}>
              {persona.description}
            </p>
          </div>

          <div className={`rounded-2xl border p-5 ${isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/30 border-white/10"}`}>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED] mb-2">
              Executive Synthesis (Domain + Facet Spread)
            </p>
            <p className="text-sm leading-relaxed">{report.executiveSummary}</p>
          </div>

          <p className={`text-[11px] font-mono leading-relaxed ${subtleText}`}>
            Methodology Disclosure: {report.scaleDisclaimer}
          </p>
        </section>

        {/* Five-Domain Overview + Within-Domain Facet Spread Plot */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
                Five-Domain Architecture
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal">
                Domain Averages vs. Internal 6-Facet Spread
              </h2>
            </div>
            <span className={`text-[11px] font-mono ${subtleText}`}>
              Hollow dots = 6 individual facets · Bar = domain mean (0–100 raw linear)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {report.domainAnalyses.map((d) => {
              const isOpen = expandedDomain === d.domainId;
              return (
                <article
                  key={d.domainId}
                  data-testid={`domain-card-${d.domainId}`}
                  className={`rounded-2xl border overflow-hidden ${card}`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedDomain(isOpen ? "" : d.domainId)}
                    className="w-full text-left p-5 sm:p-6 flex flex-col gap-4 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base sm:text-lg font-semibold">{d.label}</h3>
                        <span className="font-mono text-sm font-bold text-[#7C3AED]" data-testid={`domain-score-${d.domainId}`}>
                          {d.score !== null ? `${d.score}%` : "N/A"}
                        </span>
                        {d.isDivergentWithinDomain && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/25">
                            {d.spread}pt facet split
                          </span>
                        )}
                      </div>
                      <span className={subtleText}>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>

                    {/* Code-driven SVG dot-range plot */}
                    <div className="w-full">
                      <svg
                        viewBox="0 0 400 30"
                        className="w-full h-8 overflow-visible"
                        role="img"
                        aria-label={`${d.label} domain score ${d.score ?? 0}% with 6-facet spread`}
                      >
                        <line
                          x1="0" y1="15" x2="400" y2="15"
                          stroke={isLight ? "#E4E4E7" : "rgba(255,255,255,0.12)"}
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        {d.highestFacet && d.lowestFacet && (
                          <line
                            x1={(d.lowestFacet.score ?? 0) * 4}
                            y1="15"
                            x2={(d.highestFacet.score ?? 0) * 4}
                            y2="15"
                            stroke="#7C3AED"
                            strokeOpacity="0.45"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        )}
                        {d.facets.map((f) =>
                          f.score !== null ? (
                            <circle
                              key={f.facetCode}
                              cx={f.score * 4}
                              cy="15"
                              r="4.5"
                              fill={isLight ? "#FFFFFF" : "#0F1016"}
                              stroke="#A78BFA"
                              strokeWidth="2"
                            >
                              <title>{`${f.facetCode} ${f.facetLabel}: ${f.score}%`}</title>
                            </circle>
                          ) : null
                        )}
                        {d.score !== null && (
                          <rect
                            x={d.score * 4 - 2.5}
                            y="4"
                            width="5"
                            height="22"
                            rx="2"
                            fill="#7C3AED"
                          />
                        )}
                      </svg>
                    </div>

                    <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>{d.summary}</p>
                  </button>

                  {isOpen && (
                    <div className={`border-t ${isLight ? "border-zinc-200 bg-[#FAFAF8]" : "border-white/10 bg-black/25"} p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`}>
                      {d.facets.map((f) => (
                        <div
                          key={f.facetCode}
                          className={`rounded-xl border p-4 space-y-2 ${isLight ? "bg-white border-zinc-200" : "bg-[#0F1016] border-white/10"}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">
                              <span className="font-mono text-[#7C3AED] mr-1.5">{f.facetCode}</span>
                              {f.facetLabel}
                            </span>
                            <span className="font-mono text-xs font-bold">
                              {f.score !== null ? `${f.score}%` : "N/A"}
                            </span>
                          </div>
                          <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? "bg-zinc-200" : "bg-white/10"}`}>
                            <div
                              className="h-full rounded-full bg-[#7C3AED]"
                              style={{ width: `${f.score ?? 0}%` }}
                            />
                          </div>
                          <p className={`text-[11px] leading-relaxed ${subtleText}`}>{f.interpretation}</p>
                          <div className="text-[10px] space-y-0.5 pt-1">
                            <p><strong className="text-emerald-500">Strength:</strong> {f.strength}</p>
                            <p><strong className="text-amber-500">Blind spot:</strong> {f.blindSpot}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setShowEvidenceId(showEvidenceId === f.facetCode ? null : f.facetCode)
                            }
                            className="text-[10px] font-mono uppercase tracking-wider text-[#7C3AED] hover:underline cursor-pointer"
                          >
                            {showEvidenceId === f.facetCode ? "Hide evidence" : "Evidence & uncertainty"}
                          </button>
                          {showEvidenceId === f.facetCode && (
                            <div className={`rounded-lg p-2 text-[9px] font-mono leading-relaxed break-words ${isLight ? "bg-zinc-100 text-zinc-700" : "bg-black/50 text-zinc-300"}`}>
                              instrument={f.evidence.instrumentId} · rule={f.evidence.ruleId} · rawMean={f.rawMean} · provenance={f.evidence.provenance}
                              <br />
                              {f.evidence.uncertaintyNote}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Mixed-Trait Facet Interactions */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">
            Facet-Level Interactions, Communication &amp; Decisions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.mixedTraitInteractions.map((inter) => (
              <article key={inter.id} className={`rounded-2xl border p-6 space-y-3 ${card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{inter.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chip}`}>
                    {inter.evidence.map((e) => `${e.facet} ${e.score}%`).join(" · ")}
                  </span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>{inter.observation}</p>
                <div className="text-xs space-y-1.5 pt-1">
                  <p><strong className="text-emerald-500">Strength:</strong> {inter.strength}</p>
                  <p><strong className="text-amber-500">Blind spot:</strong> {inter.blindSpot}</p>
                  <p><strong className="text-[#7C3AED]">Communication:</strong> {inter.communicationNote}</p>
                  <p><strong className={isLight ? "text-zinc-800" : "text-zinc-200"}>Decision reflection:</strong> {inter.decisionReflection}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`rounded-2xl border p-5 space-y-2 ${card}`}>
              <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                Communication Preferences
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {report.communicationPreferences.map((c) => <li key={c}>• {c}</li>)}
              </ul>
            </div>
            <div className={`rounded-2xl border p-5 space-y-2 ${card}`}>
              <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                Decision-Making Reflections
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {report.decisionReflections.map((c) => <li key={c}>• {c}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* 6-Field Development Playbook */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">
            Personalized Behavioral Experiments (6-Field Protocol)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.developmentPlaybook.map((exp) => (
              <article key={exp.id} className={`rounded-2xl border p-6 space-y-2.5 ${card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{exp.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chip}`}>
                    {exp.evidence.map((e) => `${e.facet ?? e.domain} ${e.score ?? "N/A"}%`).join(" · ")}
                  </span>
                </div>
                <p className="text-xs leading-relaxed"><strong>Activity:</strong> {exp.activity}</p>
                <p className={`text-xs ${subtleText}`}><strong>Time:</strong> {exp.timeCommitment}</p>
                <p className="text-xs"><strong>Observable outcome:</strong> {exp.observableOutcome}</p>
                <p className="text-xs"><strong>Reflection:</strong> {exp.reflectionQuestion}</p>
                <p className={`text-[11px] ${subtleText}`}><strong>When unsuitable:</strong> {exp.whenUnsuitable}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Shareable Identity Card Preview (zero private answers exposed) */}
        <section className={`rounded-3xl border p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${isLight ? "bg-[#0F1020] text-white border-zinc-800" : "bg-gradient-to-br from-[#161224] via-[#0F1016] to-[#08080B] border-violet-500/25"}`}>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.28em] text-violet-300">
              <Share2 className="w-3 h-3" /> Shareable Identity Summary · Private Answers Excluded
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal">{persona.label}</h3>
            <p className="text-xs text-zinc-400">
              Peak Facets:{" "}
              {report.highestFacets
                .slice(0, 3)
                .map((f) => `${f.facetCode} ${f.facetLabel} (${f.score}%)`)
                .join(" · ")}
            </p>
          </div>
          <div className="text-left sm:text-right font-mono text-[10px] text-zinc-400 shrink-0">
            <div>IPIP-NEO-120 · NON-NORMATIVE</div>
            <div className="text-violet-300 mt-1">PSYPHER // {report.reproducibilityDigest}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
