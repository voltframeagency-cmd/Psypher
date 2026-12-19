"use client";

import React, { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { gsap } from "gsap";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NarrativeBlockProps {
  content: string;
  className?: string;
  animate?: boolean;
  theme?: "light" | "dark";
}

/**
 * NarrativeBlock: The High-Fluency 'Personal Intelligence Dossier' Component.
 * Uses EB Garamond serif typography, disciplined 65ch line length,
 * and generous vertical spacing instead of horizontal divider rules.
 */
export default function NarrativeBlock({
  content,
  className,
  animate = true,
  theme = "light",
}: NarrativeBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animate || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const targets = containerRef.current?.querySelectorAll("p, h2, li, blockquote");
      if (targets && targets.length > 0) {
        gsap.fromTo(
          targets,
          { opacity: 0, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.05,
            ease: "power3.out",
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [animate, content]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "narrative-block font-serif leading-[1.75] selection:bg-purple-500/20 py-16",
        theme === "light" ? "text-zinc-900" : "text-zinc-300",
        "max-w-[65ch] mx-auto text-lg md:text-xl antialiased tracking-[-0.01em]",
        className
      )}
      style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
    >
      <ReactMarkdown
        components={{
          p: ({ children }) => (
            <p className="mb-10 last:mb-0 font-normal leading-relaxed">{children}</p>
          ),
          h2: ({ children }) => (
            <div className="mb-10 mt-16 first:mt-0">
              <h2
                className={cn(
                  "text-3xl md:text-4xl font-serif tracking-tight mb-4 uppercase font-black",
                  theme === "light" ? "text-black" : "text-white"
                )}
              >
                {children}
              </h2>
              <div className="w-12 h-[2px] bg-purple-600" />
            </div>
          ),
          strong: ({ children }) => (
            <strong
              className={cn(
                "font-bold underline decoration-purple-500/40 decoration-2 underline-offset-4",
                theme === "light" ? "text-black" : "text-white"
              )}
            >
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em
              className={cn(
                "italic font-medium",
                theme === "light" ? "text-zinc-600" : "text-zinc-400"
              )}
            >
              {children}
            </em>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

      <div className="mt-16 text-center opacity-20">
        <span className="text-[10px] font-mono tracking-[0.8em] uppercase">
          Dossier_End
        </span>
      </div>
    </div>
  );
}
