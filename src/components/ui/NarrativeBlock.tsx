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
            <p className="mb-7 last:mb-0 font-normal leading-[1.72]">{children}</p>
          ),
          h1: ({ children }) => (
            <div className="mb-6 mt-10 first:mt-0">
              <h2
                className={cn(
                  "text-2xl md:text-3xl font-serif font-medium tracking-tight mb-3",
                  theme === "light" ? "text-zinc-950" : "text-white"
                )}
              >
                {children}
              </h2>
              <div className="w-10 h-[1.5px] bg-[#6D28D9]" />
            </div>
          ),
          h2: ({ children }) => (
            <div className="mb-5 mt-10 first:mt-0">
              <h2
                className={cn(
                  "text-xl md:text-2xl font-serif font-medium tracking-tight mb-2.5",
                  theme === "light" ? "text-zinc-900" : "text-zinc-100"
                )}
              >
                {children}
              </h2>
              <div className="w-8 h-[1px] bg-purple-500/60" />
            </div>
          ),
          h3: ({ children }) => (
            <h3
              className={cn(
                "text-lg md:text-xl font-serif font-semibold tracking-tight mt-8 mb-3 first:mt-0",
                theme === "light" ? "text-zinc-900" : "text-zinc-100"
              )}
            >
              {children}
            </h3>
          ),
          strong: ({ children }) => (
            <strong
              className={cn(
                "font-semibold",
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
    </div>
  );
}
