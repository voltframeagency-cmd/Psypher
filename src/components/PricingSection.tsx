"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Check, ArrowRight, Zap, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import SpotlightCard from "./ui/SpotlightCard";
import { ORDERED_PRICING_TIERS, PRICING_TEST_MODE_BANNER } from "@/config/pricing";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const TIER_ICONS = {
  core: Target,
  dossier: Zap,
  executive: Users,
};

export default function PricingSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".pricing-card", { y: 40, opacity: 0 });

      gsap.to(".pricing-card", {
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
    <section
      ref={containerRef}
      id="pricing"
      className="py-32 px-6 bg-[#FAFAF8]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <span className="block text-accent text-xs font-bold tracking-[0.4em] uppercase mb-4">
            One-Time Payment
          </span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight">
            Choose the depth <br />
            <span className="text-foreground/40 italic block md:inline">
              you are ready for.
            </span>
          </h2>
          <p className="text-foreground/40 text-sm mt-6 max-w-md mx-auto">
            No subscriptions. No recurring charges. Pay once for your Personal Intelligence Dossier with private magic-link access.
          </p>
          <p className="inline-block mt-4 px-3 py-1 rounded-full border border-violet-300/60 bg-violet-50 font-mono text-[10px] tracking-[0.2em] uppercase text-[#6D28D9]">
            {PRICING_TEST_MODE_BANNER}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {ORDERED_PRICING_TIERS.map((tier) => {
            const Icon = TIER_ICONS[tier.id];
            return (
              <SpotlightCard
                key={tier.id}
                className={cn(
                  "pricing-card group relative p-12 rounded-3xl border transition-all duration-500 hover:shadow-2xl flex flex-col",
                  tier.highlighted
                    ? "bg-accent text-white border-accent scale-105 z-10 shadow-xl shadow-accent/20"
                    : "bg-white/70 border-neutral-200/50 text-foreground backdrop-blur-md shadow-sm"
                )}
                glowColor={
                  tier.highlighted
                    ? "rgba(255, 255, 255, 0.22)"
                    : "rgba(139, 92, 246, 0.12)"
                }
                radius={380}
              >
                <div className="mb-10">
                  <div
                    className={cn(
                      "p-3 rounded-full inline-flex mb-8",
                      tier.highlighted
                        ? "bg-white/10 text-white"
                        : "bg-accent/5 text-accent"
                    )}
                  >
                    <Icon size={32} />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">
                    {tier.name}
                  </h3>
                  <p
                    className={cn(
                      "text-sm font-medium leading-relaxed mb-10",
                      tier.highlighted
                        ? "text-white/80"
                        : "text-foreground/60"
                    )}
                  >
                    {tier.description}
                  </p>
                  <div className="flex items-baseline mb-12">
                    <span className="text-4xl md:text-6xl font-black tabular-nums">
                      {tier.priceLabel}
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-6 mb-12">
                  {tier.features.map((feature, j) => (
                    <div key={j} className="flex items-center space-x-3">
                      <Check
                        className={cn(
                          "shrink-0",
                          tier.highlighted ? "text-white/40" : "text-accent"
                        )}
                        size={18}
                      />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/assessment?tier=${tier.id}`}
                  className={cn(
                    "w-full py-6 text-sm font-black uppercase tracking-widest transition-all duration-300 rounded-sm flex items-center justify-center group",
                    tier.highlighted
                      ? "bg-white text-accent hover:bg-white/90"
                      : "bg-foreground text-white hover:bg-accent"
                  )}
                >
                  {tier.ctaLabel}
                  <ArrowRight
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                    size={16}
                  />
                </Link>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
