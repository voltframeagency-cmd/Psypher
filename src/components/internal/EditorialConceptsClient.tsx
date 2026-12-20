"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp, Check } from "lucide-react";
import {
  buildPersonaNeo120Report,
  type SyntheticPersonaId,
} from "@/lib/psychology/modular/neo120-report";

type ConceptId = "monograph" | "atelier" | "instrument";
type CostState = "strength" | "overextended" | "watch";

const HUMAN_OPENERS: Record<
  "warm-connector" | "analytical-sentinel",
  {
    headline: string;
    lead: string;
    question: string;
    rationale: string;
  }
> = {
  "warm-connector": {
    headline: "You may be the person others feel comfortable approaching.",
    lead: "Your profile blends easy interpersonal warmth with steady emotional footing. When conversations turn tense or stakes feel uncertain, you likely keep the room calm enough for real thoughts to surface.",
    question:
      "There is a quieter question worth exploring, however. When you make room for everyone else's concerns, how often do you reserve equal room for your own?",
    rationale:
      "This opening draws on your measured Agreeableness (92/100) and low Neuroticism (29/100), paired with high Extraversion warmth facets (E1 Friendliness 100/100, E2 Gregariousness 100/100) relative to Assertiveness (E3 50/100).",
  },
  "analytical-sentinel": {
    headline: "You likely notice structural cracks before the room speaks up.",
    lead: "Your pattern combines sustained solo focus with disciplined verification. Rather than leaning on volume or speed, you earn trust through careful preparation and measured judgment.",
    question:
      "A gentle question to carry through this week: when a decision is genuinely reversible, how much certainty is actually enough before sharing your working draft?",
    rationale:
      "This opening draws on your measured Conscientiousness (88/100), restrained Extraversion (25/100), peak Intellect (O5 100/100), and elevated Cautiousness (C6 100/100).",
  },
};

export default function EditorialConceptsClient() {
  const [concept, setConcept] = useState<ConceptId>("monograph");
  const [personaId, setPersonaId] = useState<"warm-connector" | "analytical-sentinel">(
    "warm-connector"
  );
  const [showWhy, setShowWhy] = useState(false);
  const [costState, setCostState] = useState<CostState>("strength");
  const [showMoreExperiments, setShowMoreExperiments] = useState(false);
  const [checkedDays, setCheckedDays] = useState<number[]>([0, 2]);

  const { report } = useMemo(
    () => buildPersonaNeo120Report(personaId as SyntheticPersonaId, "en"),
    [personaId]
  );

  const opener = HUMAN_OPENERS[personaId];
  const heroCost = report.hiddenCosts[0];
  const primaryExp = report.developmentPlaybook[0];
  const extraExps = report.developmentPlaybook.slice(1, 4);

  const toggleDay = (idx: number) => {
    setCheckedDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
    );
  };

  const activeCostImg =
    costState === "strength" ? heroCost.strengthAsset : heroCost.overextendedAsset;
  const activeCostAlt =
    costState === "strength" ? heroCost.strengthAlt : heroCost.overextendedAlt;
  const activeCostText =
    costState === "strength"
      ? heroCost.strengthState
      : costState === "overextended"
        ? heroCost.overextendedState
        : heroCost.whatToWatchFor;

  const concepts: Array<{ id: ConceptId; testId: string; num: string; title: string; ref: string }> = [
    { id: "monograph", testId: "concept-tab-1", num: "01", title: "The Monograph", ref: "Economist × Art Catalogue" },
    { id: "atelier", testId: "concept-tab-2", num: "02", title: "Stockholm Atelier", ref: "Bang & Olufsen × Gallery" },
    { id: "instrument", testId: "concept-tab-3", num: "03", title: "Obsidian Instrument", ref: "Apple × WHOOP / Oura" },
  ];

  // Shared top switcher bar (internal review chrome — clearly separated from publication canvas)
  const renderSwitcher = () => (
    <div className="sticky top-0 z-40 bg-[#0A0A0E]/92 backdrop-blur-md border-b border-white/10 text-white px-4 sm:px-8 py-3">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/report/deep-preview"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Deep Preview
          </Link>
          <span className="text-zinc-600">|</span>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-violet-300">
            Wave 5C Editorial Concepts (Internal · noindex)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {concepts.map((c) => (
            <button
              key={c.id}
              type="button"
              data-testid={c.testId}
              onClick={() => {
                setConcept(c.id);
                setShowWhy(false);
                setCostState("strength");
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                concept === c.id
                  ? "bg-[#7C3AED] text-white"
                  : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {c.num} {c.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              setPersonaId((p) =>
                p === "warm-connector" ? "analytical-sentinel" : "warm-connector"
              )
            }
            className="px-3 py-1.5 rounded-full border border-white/15 text-[10px] font-mono uppercase tracking-wider text-zinc-200 hover:border-violet-400 cursor-pointer"
          >
            {personaId === "warm-connector" ? "Switch: Sentinel" : "Switch: Connector"}
          </button>
        </div>
      </div>
    </div>
  );

  // Reusable progressive disclosure "Why this appears in your report"
  const renderWhyDrawer = (dark: boolean) => (
    <div className="pt-2">
      <button
        type="button"
        onClick={() => setShowWhy((s) => !s)}
        className={`inline-flex items-center gap-2 text-xs font-medium tracking-wide cursor-pointer transition-colors ${
          dark
            ? "text-zinc-300 hover:text-white"
            : "text-zinc-700 hover:text-black"
        }`}
      >
        <span className="border-b border-current pb-0.5">
          Why this appears in your report
        </span>
        {showWhy ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {showWhy && (
        <div
          className={`mt-4 pt-4 border-t text-sm leading-relaxed max-w-[60ch] space-y-2 ${
            dark
              ? "border-white/15 text-zinc-300"
              : "border-zinc-300 text-zinc-700"
          }`}
        >
          <p>{opener.rationale}</p>
          <p className={`text-xs ${dark ? "text-zinc-500" : "text-zinc-500"}`}>
            IPIP-NEO-120 raw linear scale (0–100, non-normative; not a population percentile or clinical score).
          </p>
        </div>
      )}
    </div>
  );

  // Reusable Single-Focus Weekly Experiment with 7-day tracker
  const renderWeeklyExperiment = (dark: boolean) => (
    <div className="space-y-8">
      <div className="space-y-3 max-w-[62ch]">
        <p className={`text-xs tracking-[0.22em] uppercase ${dark ? "text-violet-300" : "text-[#6D28D9]"}`}>
          Recommended Experiment This Week
        </p>
        <h3 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight">
          {primaryExp.title}
        </h3>
        <p className={`text-base leading-relaxed ${dark ? "text-zinc-300" : "text-zinc-700"}`}>
          {primaryExp.activity}
        </p>
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-y ${
          dark ? "border-white/12" : "border-zinc-300"
        }`}
      >
        <div className="space-y-1.5">
          <div className={`text-xs uppercase tracking-widest ${dark ? "text-zinc-500" : "text-zinc-500"}`}>
            Triggering Situation
          </div>
          <p className="text-sm leading-relaxed">{primaryExp.triggerCue}</p>
        </div>
        <div className="space-y-1.5">
          <div className={`text-xs uppercase tracking-widest ${dark ? "text-zinc-500" : "text-zinc-500"}`}>
            Seven-Day Practice Tracker
          </div>
          <div className="flex items-center gap-2 pt-1">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => {
              const active = checkedDays.includes(idx);
              return (
                <button
                  key={`${day}-${idx}`}
                  type="button"
                  onClick={() => toggleDay(idx)}
                  aria-label={`Day ${idx + 1} check`}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-mono transition-colors cursor-pointer border ${
                    active
                      ? "bg-[#7C3AED] border-[#7C3AED] text-white"
                      : dark
                        ? "border-white/20 text-zinc-400 hover:border-violet-400"
                        : "border-zinc-400 text-zinc-700 hover:border-[#6D28D9]"
                  }`}
                >
                  {active ? <Check className="w-3.5 h-3.5" /> : day}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className={`text-sm italic max-w-[60ch] ${dark ? "text-zinc-400" : "text-zinc-600"}`}>
          Reflection: {primaryExp.reflectionQuestion}
        </p>

        <button
          type="button"
          onClick={() => setShowMoreExperiments((s) => !s)}
          className={`inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] cursor-pointer ${
            dark ? "text-violet-300 hover:text-white" : "text-[#6D28D9] hover:text-black"
          }`}
        >
          {showMoreExperiments
            ? "Hide additional experiments"
            : `Explore ${extraExps.length} additional experiments`}
          {showMoreExperiments ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {showMoreExperiments && (
          <div className={`divide-y pt-2 border-t ${dark ? "divide-white/10 border-white/10" : "divide-zinc-300 border-zinc-300"}`}>
            {extraExps.map((e) => (
              <div key={e.id} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4 font-medium text-sm">{e.title}</div>
                <div className={`md:col-span-8 text-sm leading-relaxed ${dark ? "text-zinc-400" : "text-zinc-600"}`}>
                  {e.activity}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // CONCEPT 01 — THE MONOGRAPH (Warm charcoal ink & bone-ivory, hairline rules, zero boxes)
  if (concept === "monograph") {
    return (
      <div className="min-h-screen bg-[#141312] text-[#F2ECE1]">
        {renderSwitcher()}
        <article className="max-w-5xl mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-24">
          {/* A. Cover & Human Opening */}
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div className="flex items-center gap-4 text-[11px] tracking-[0.26em] uppercase text-[#C9C1B2]">
                <span>Psypher Monograph</span>
                <span className="h-px w-8 bg-[#C9C1B2]/40" />
                <span>{report.commissionedCover.reportId}</span>
              </div>
              <h1
                className="text-4xl sm:text-6xl leading-[1.05] font-normal tracking-tight text-[#F7F2E8]"
                style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
              >
                {opener.headline}
              </h1>
              <p className="text-lg leading-[1.7] text-[#D8D0C2] max-w-[56ch]">
                {opener.lead}
              </p>
              <p
                className="italic text-2xl leading-relaxed text-[#E9DFCD] max-w-[54ch] border-l border-[#7C3AED] pl-5"
                style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
              >
                {opener.question}
              </p>
              {renderWhyDrawer(true)}
            </div>

            <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-4">
              <div className="w-full max-w-[380px] aspect-square overflow-hidden">
                <Image
                  src={report.commissionedCover.sculpture.src}
                  alt={report.commissionedCover.sculpture.altEn}
                  width={768}
                  height={768}
                  unoptimized
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#9E9587]">
                {report.commissionedCover.editorialTitle} · {report.commissionedCover.materialComposition}
              </p>
            </div>
          </header>

          {/* B. Cost of Your Strengths — Open Editorial Spread */}
          <section className="pt-16 border-t border-[#F2ECE1]/15 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.26em] text-violet-300">
                Chapter IV · The Cost of Your Strengths
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-[1.1]">
                {heroCost.headline}
              </h2>
              <div className="flex flex-wrap gap-6 border-b border-[#F2ECE1]/15 pb-3 text-xs uppercase tracking-[0.18em]">
                {(
                  [
                    ["strength", "Strength"],
                    ["overextended", "When Overextended"],
                    ["watch", "What to Watch For"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCostState(k)}
                    className={`pb-3 -mb-[13px] border-b transition-colors cursor-pointer ${
                      costState === k
                        ? "border-[#A78BFA] text-white"
                        : "border-transparent text-[#9E9587] hover:text-[#F2ECE1]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-lg leading-[1.7] text-[#DDD5C7] max-w-[54ch]">
                {activeCostText}
              </p>
              <p className="text-xs font-mono text-[#9E9587]">
                Based on {heroCost.domainLabel} {heroCost.score}/100 (raw linear 0–100 scale)
              </p>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center">
              <div className="w-full max-w-[440px] aspect-square overflow-hidden">
                <Image
                  src={activeCostImg}
                  alt={activeCostAlt}
                  width={768}
                  height={768}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>

          {/* C. Single-Focus Weekly Experiment */}
          <section className="pt-16 border-t border-[#F2ECE1]/15">
            {renderWeeklyExperiment(true)}
          </section>
        </article>
      </div>
    );
  }

  // CONCEPT 02 — THE STOCKHOLM ATELIER (Daylight alabaster #F6F5F1, museum placard serenity)
  if (concept === "atelier") {
    return (
      <div className="min-h-screen bg-[#F6F5F1] text-[#17171B]">
        {renderSwitcher()}
        <article className="max-w-5xl mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-24">
          <header className="space-y-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 pb-4 text-[11px] tracking-[0.22em] uppercase text-zinc-500">
              <span>Psypher · Stockholm Edition</span>
              <span>{report.commissionedCover.editorialTitle}</span>
              <span>{report.commissionedCover.reportId}</span>
            </div>

            <div className="max-w-3xl space-y-7">
              <h1
                className="text-4xl sm:text-6xl leading-[1.06] font-normal tracking-tight text-[#111114]"
                style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
              >
                {opener.headline}
              </h1>
              <p className="text-lg leading-[1.75] text-zinc-700 max-w-[60ch]">
                {opener.lead}
              </p>
              <p className="text-base leading-[1.7] text-zinc-600 max-w-[58ch]">
                {opener.question}
              </p>
              {renderWhyDrawer(false)}
            </div>

            <figure className="space-y-3">
              <div className="w-full rounded-none bg-[#0A0A0D] overflow-hidden flex items-center justify-center py-10">
                <Image
                  src={report.commissionedCover.sculpture.src}
                  alt={report.commissionedCover.sculpture.altEn}
                  width={768}
                  height={768}
                  unoptimized
                  priority
                  className="w-full max-w-[380px] aspect-square object-cover"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                <span>
                  Plate I — {report.commissionedCover.materialComposition}
                </span>
                <span className="italic">
                  Planned Wave 5C upgrade: native alabaster daylight-studio renders
                </span>
              </figcaption>
            </figure>
          </header>

          <section className="pt-14 border-t border-zinc-300 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 bg-[#0A0A0D] p-6">
              <Image
                src={activeCostImg}
                alt={activeCostAlt}
                width={768}
                height={768}
                unoptimized
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-6 lg:pt-4">
              <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">
                04 · {heroCost.domainLabel} · {heroCost.score}/100
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">
                {heroCost.headline}
              </h2>
              <div className="inline-flex border border-zinc-300 divide-x divide-zinc-300">
                {(
                  [
                    ["strength", "Strength"],
                    ["overextended", "Overextended"],
                    ["watch", "Watch For"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCostState(k)}
                    className={`px-4 py-2 text-xs tracking-wide cursor-pointer transition-colors ${
                      costState === k
                        ? "bg-[#17171B] text-white"
                        : "bg-transparent text-zinc-700 hover:bg-zinc-200/60"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-base sm:text-lg leading-[1.75] text-zinc-700 max-w-[56ch]">
                {activeCostText}
              </p>
            </div>
          </section>

          <section className="pt-14 border-t border-zinc-300">
            {renderWeeklyExperiment(false)}
          </section>
        </article>
      </div>
    );
  }

  // CONCEPT 03 — THE OBSIDIAN INSTRUMENT (Apple Hardware × WHOOP / Oura theater)
  return (
    <div className="min-h-screen bg-[#07070A] text-[#F5F5F7]">
      {renderSwitcher()}
      <div className="space-y-24 pb-24">
        {/* Full-bleed theatrical cover split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 min-h-[76vh] border-b border-white/10">
          <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-14 lg:px-20 py-16 space-y-8">
            <div className="text-xs font-mono uppercase tracking-[0.26em] text-violet-300">
              {report.commissionedCover.editorialTitle} · {report.commissionedCover.reportId}
            </div>
            <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.06]">
              {opener.headline}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-zinc-400 max-w-[52ch]">
              {opener.lead}
            </p>
            <p className="text-base leading-relaxed text-zinc-200 max-w-[52ch]">
              {opener.question}
            </p>
            {renderWhyDrawer(true)}
            {/* Quiet tabular /100 readout strip */}
            <div className="grid grid-cols-5 gap-3 pt-4 border-t border-white/10 max-w-lg">
              {report.domainAnalyses.map((d) => (
                <div key={d.domainId} className="space-y-1">
                  <div className="text-[10px] font-mono uppercase text-zinc-500">
                    {d.domainId.slice(0, 4)}
                  </div>
                  <div className="text-sm font-mono tabular-nums text-white">
                    {d.score ?? "—"}/100
                  </div>
                  <div className="h-0.5 w-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#7C3AED]"
                      style={{ width: `${d.score ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-black flex items-center justify-center p-10 lg:p-16 border-t lg:border-t-0 lg:border-l border-white/10">
            <Image
              src={report.commissionedCover.sculpture.src}
              alt={report.commissionedCover.sculpture.altEn}
              width={768}
              height={768}
              unoptimized
              priority
              className="w-full max-w-[500px] aspect-square object-cover"
            />
          </div>
        </section>

        {/* Full-width theatrical Cost-of-Strengths stage */}
        <section className="max-w-6xl mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 bg-black border border-white/10 p-6 sm:p-10 flex items-center justify-center">
            <Image
              src={activeCostImg}
              alt={activeCostAlt}
              width={768}
              height={768}
              unoptimized
              className="w-full max-w-[440px] aspect-square object-cover"
            />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-zinc-500">
              {heroCost.domainLabel} · {heroCost.score}/100
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              {heroCost.headline}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["strength", "Strength"],
                  ["overextended", "When Overextended"],
                  ["watch", "What to Watch For"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCostState(k)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    costState === k
                      ? "bg-white text-black"
                      : "bg-white/8 text-zinc-300 hover:bg-white/15"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-base leading-relaxed text-zinc-300">
              {activeCostText}
            </p>
          </div>
        </section>

        {/* Single-Focus Weekly Experiment */}
        <section className="max-w-5xl mx-auto px-6 sm:px-10 pt-16 border-t border-white/10">
          {renderWeeklyExperiment(true)}
        </section>
      </div>
    </div>
  );
}
