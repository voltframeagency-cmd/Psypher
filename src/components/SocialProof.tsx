"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ShieldCheck, Layers, Lock } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const EVIDENCE_PILLARS = [
  {
    icon: Layers,
    eyebrow: "Measurement Provenance",
    title: "Measured vs. Derived — Always Labeled",
    body: "Every dossier separates directly administered scales (BFI-2-S, DTDD, AAS-12, scenario choices) from derived interpretations and illustrative contrasts.",
  },
  {
    icon: ShieldCheck,
    eyebrow: "Scientific Restraint",
    title: "Reference-Based Uncertainty Bands",
    body: "Scores show uncertainty intervals estimated from published instrument reliability — never presented as clinical diagnoses or fabricated norms.",
  },
  {
    icon: Lock,
    eyebrow: "Privacy & Trust",
    title: "One-Time Purchase. Private Access.",
    body: "Signed HttpOnly sessions, hashed 256-bit tokens, no recurring subscription traps, and no private report indexing.",
  },
];

export default function SocialProof() {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top center",
        onEnter: () => {
          gsap.to(document.body, {
            backgroundColor: "#FAFAF8",
            color: "#111111",
            duration: 0.8,
          });
        },
      });

      gsap.set(".evidence-item", { y: 30, opacity: 0 });
      gsap.to(".evidence-item", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 65%",
          once: true,
        },
        y: 0,
        opacity: 1,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 px-6 bg-[#FAFAF8] text-[#111111]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <span className="block text-[#6D28D9] text-xs font-bold tracking-[0.4em] uppercase mb-4">
            Evidence Over Hype
          </span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight">
            Inspect the method.{" "}
            <span className="text-foreground/40 italic block md:inline">
              No fake proof.
            </span>
          </h2>
          <p className="text-foreground/60 text-sm max-w-xl mx-auto mt-6 leading-relaxed">
            Before committing to an assessment, explore a complete synthetic sample dossier and verify how every section is scored.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {EVIDENCE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="evidence-item p-10 bg-white border border-foreground/10 rounded-xl shadow-sm space-y-4"
              >
                <Icon className="text-[#6D28D9]" size={24} />
                <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-foreground/50">
                  {item.eyebrow}
                </p>
                <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="text-sm text-foreground/65 leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/report?demo=true"
            className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#08080B] text-[#FAFAF8] font-mono text-xs uppercase tracking-[0.2em] hover:bg-[#6D28D9] transition-colors"
          >
            Open Synthetic Sample Dossier
          </Link>
        </div>
      </div>
    </section>
  );
}
