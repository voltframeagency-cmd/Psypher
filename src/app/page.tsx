'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const CrystalizedBall = dynamic(() => import('@/components/ui/CrystalizedBall'), { ssr: false });
const LaserFlow = dynamic(() => import('@/components/ui/LaserFlow'), { ssr: false });
const GlassCoins = dynamic(() => import('@/components/ui/GlassCoins'), { ssr: false });

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

import { MOCKUP_LAYERS, RadarChartSection, RingChartSection, ProgressBarSection } from "@/components/landing/FrameworkVisualMockups";
import { MARKETING_SAMPLE_META } from "@/lib/psychology/marketing-sample";
import LazyMount from "@/components/ui/LazyMount";
export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const footerLogoRef = useRef<HTMLImageElement>(null);
  const darkSectionRef = useRef<HTMLDivElement>(null);
  const lightSectionRef = useRef<HTMLDivElement>(null);
  const neuralTrackRef = useRef<HTMLDivElement>(null);
  const neuralSectionRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const reportCardRef = useRef<HTMLDivElement>(null);

  const [activeLayerIndex, setActiveLayerIndex] = useState(0);

  useEffect(() => {
    const handleResize = () => undefined;
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveLayerIndex((prev) => (prev + 1) % MOCKUP_LAYERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px)').matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveData = Boolean(nav.connection?.saveData);
    const hasHardware = (navigator.hardwareConcurrency ?? 4) >= 4;
    if (prefersReducedMotion || !isDesktop || saveData || !hasHardware) {
      return;
    }
    const attach = () => {
      if (!video.src) {
        video.src = '/assets/hero-bg.mp4';
        video.preload = 'metadata';
        video.load();
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Poster remains visible if autoplay is deferred.
        });
      }
    };
    const timer = window.setTimeout(attach, 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      // Initialize states with safety checks (preserve white logo & violet dot on dark mobile hero)
      if (logoRef.current) {
        const isDesktop = window.matchMedia('(min-width: 768px)').matches;
        gsap.set(logoRef.current, {
          filter: isDesktop ? "invert(0) hue-rotate(0deg)" : "invert(1) hue-rotate(180deg)",
          maxWidth: "180px",
        });
      }
      if (footerLogoRef.current) gsap.set(footerLogoRef.current, { filter: "invert(1) hue-rotate(180deg)", maxWidth: "120px" });
      gsap.set('.nav-item', { color: "#F5F0EB" });
      gsap.set('.nav-button', { backgroundColor: "rgba(255, 255, 255, 0.1)", color: "#FFFFFF", border: "1px solid rgba(255, 255, 255, 0.2)" });

      // Moved color shift ScrollTriggers to the bottom of the GSAP ctx scope 
      // to ensure they calculate their positions after the pin-spacers are injected.

      // Hero Entrance Sequence
      const heroTl = gsap.timeline();
      heroTl
        .fromTo('#hero-reveal-circle', 
          { attr: { r: 0 } },
          { 
            attr: { r: 1.5 },
            duration: 1.8,
            ease: 'power3.inOut'
          },
          0
        )
        .fromTo('.hero-clip-notched',
          { opacity: 0 },
          { opacity: 1, duration: 1.0, ease: 'power2.out' },
          0
        )
        .to('.hero-video', { opacity: prefersReducedMotion ? 0.55 : 0.78, duration: 1.4, ease: 'power2.out' }, 0.1)
        .to('.hero-title span span', { 
          y: 0, 
          duration: 1.4, 
          stagger: 0.1, 
          ease: 'expo.out' 
        }, 0.2)
        .to('.hero-desc', { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.8)
        .to('.hero-cta', { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.8);
      
      // Hero Mouse Parallax
      const handleMouseMove = (e: MouseEvent) => {
        const { clientX, clientY } = e;
        const xPos = (clientX / window.innerWidth) - 0.5;
        const yPos = (clientY / window.innerHeight) - 0.5;

        // Subtle Tilt for content
        gsap.to('.hero-content', {
          rotationY: xPos * 4,
          rotationX: -yPos * 4,
          x: xPos * 10,
          y: yPos * 10,
          duration: 1.2,
          ease: 'power2.out'
        });
      };

      window.addEventListener('mousemove', handleMouseMove);

      // How It Works
      gsap.fromTo('.hiw-header', { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: 1, scrollTrigger: { trigger: '#how-it-works', start: 'top 80%' } });
      gsap.fromTo('.hiw-card', 
        { y: 60, opacity: 0, scale: 0.98 }, 
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: '.hiw-card', start: 'top 85%' } }
      );

      // Agitation
      gsap.fromTo('.agitation-text', 
        { opacity: 0, filter: 'blur(15px)', y: 40 }, 
        { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.5, stagger: 0.3, ease: 'power2.out', scrollTrigger: { trigger: darkSectionRef.current, start: 'top 70%' } }
      );

      // Report Preview (fast, legible settle without tilt mismatch against LaserFlow bounds)
      gsap.fromTo('.report-text', { x: -24, opacity: 0.75 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: '.report-text', start: 'top 88%' } });
      gsap.fromTo('.report-card', { y: 18, opacity: 0.6 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: '.report-card', start: 'top 88%' } });
      if (document.querySelectorAll('.progress-bar-fill').length > 0) {
        gsap.fromTo('.progress-bar-fill', { width: '0%' }, { width: (i, el) => el.getAttribute('data-width'), duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.report-card', start: 'top 65%' } });
      }

      // Restrained Obsidian lock hover/float motion (respects reduced motion)
      if (!prefersReducedMotion) {
        gsap.to('.floating-lock', {
          y: -8,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }

      const reportCard = document.querySelector('.report-card');
      const floatingLock = document.querySelector('.floating-lock');
      
      if (reportCard && floatingLock) {
        reportCard.addEventListener('mousemove', (e: Event) => {
          const me = e as MouseEvent;
          const rect = reportCard.getBoundingClientRect();
          const x = (me.clientX - rect.left) / rect.width - 0.5;
          const y = (me.clientY - rect.top) / rect.height - 0.5;
          
          gsap.to(floatingLock, {
            x: x * -40,
            y: y * -40,
            rotationY: x * 15,
            rotationX: -y * 15,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });
        
        reportCard.addEventListener('mouseleave', () => {
          gsap.to(floatingLock, {
            x: 0,
            y: 0,
            rotationY: 0,
            rotationX: 0,
            duration: 1.5,
            ease: 'elastic.out(1.2, 0.6)'
          });
        });
      }

      // Neural Canvas WebP Sequence — Lazy IntersectionObserver + Bounded Sliding Buffer
      // 0 bytes downloaded on initial cold load or when prefers-reduced-motion is active.
      // Mobile (< 768px) renders only a single 25KB WebP poster lazily.
      let neuralObserver: IntersectionObserver | null = null;
      if (neuralSectionRef.current) {
        const canvas = document.getElementById("neural-canvas") as HTMLCanvasElement;
        const c2d = canvas?.getContext("2d");

        if (canvas && c2d) {
          canvas.width = 854;
          canvas.height = 480;
          const isDesktop = window.matchMedia('(min-width: 768px)').matches;

          if (prefersReducedMotion) {
            // Leave canvas empty over #0F0F0F CSS atmosphere — 0 animation bytes downloaded.
          } else if (!isDesktop) {
            neuralObserver = new IntersectionObserver(
              (entries) => {
                if (!entries.some((e) => e.isIntersecting)) return;
                neuralObserver?.disconnect();
                const poster = new window.Image();
                poster.src = '/assets/neural_sequence_webp/poster.webp';
                poster.onload = () => {
                  c2d.clearRect(0, 0, canvas.width, canvas.height);
                  c2d.drawImage(poster, 0, 0, canvas.width, canvas.height);
                };
              },
              { rootMargin: '300px 0px' }
            );
            neuralObserver.observe(neuralSectionRef.current);
          } else {
            const frameCount = 48;
            const currentFrame = (index: number) =>
              `/assets/neural_sequence_webp/frame-${Math.max(0, Math.min(frameCount - 1, index)).toString().padStart(3, '0')}.webp`;

            const frameCache = new Map<number, HTMLImageElement>();
            const seq = { frame: 0 };
            let sequenceActivated = false;

            const renderFrame = (targetIdx: number) => {
              const img = frameCache.get(targetIdx);
              if (img && img.complete && img.naturalWidth > 0) {
                c2d.clearRect(0, 0, canvas.width, canvas.height);
                c2d.drawImage(img, 0, 0, canvas.width, canvas.height);
                return;
              }
              // Fall back to nearest already-decoded frame while target loads
              let bestDist = Infinity;
              let bestImg: HTMLImageElement | null = null;
              frameCache.forEach((candidate, idx) => {
                if (candidate.complete && candidate.naturalWidth > 0) {
                  const d = Math.abs(idx - targetIdx);
                  if (d < bestDist) {
                    bestDist = d;
                    bestImg = candidate;
                  }
                }
              });
              if (bestImg) {
                c2d.clearRect(0, 0, canvas.width, canvas.height);
                c2d.drawImage(bestImg, 0, 0, canvas.width, canvas.height);
              }
            };

            const loadFrameWindow = (center: number) => {
              const radius = 10;
              const start = Math.max(0, center - 4);
              const end = Math.min(frameCount - 1, center + radius);
              for (let i = start; i <= end; i++) {
                if (!frameCache.has(i)) {
                  const img = new window.Image();
                  img.decoding = 'async';
                  img.src = currentFrame(i);
                  if (i === center) {
                    img.onload = () => renderFrame(Math.round(seq.frame));
                  }
                  frameCache.set(i, img);
                }
              }
              // Keep bounded memory footprint (evict farthest frames beyond 28)
              if (frameCache.size > 28) {
                const keys = Array.from(frameCache.keys()).sort(
                  (a, b) => Math.abs(b - center) - Math.abs(a - center)
                );
                while (frameCache.size > 24 && keys.length > 0) {
                  const dropKey = keys.shift();
                  if (dropKey !== undefined) frameCache.delete(dropKey);
                }
              }
            };

            neuralObserver = new IntersectionObserver(
              (entries) => {
                if (!entries.some((e) => e.isIntersecting) || sequenceActivated) return;
                sequenceActivated = true;
                neuralObserver?.disconnect();
                loadFrameWindow(0);
              },
              { rootMargin: '600px 0px' }
            );
            neuralObserver.observe(neuralSectionRef.current);

            const neuralTl = gsap.timeline({
              scrollTrigger: {
                trigger: neuralTrackRef.current || neuralSectionRef.current,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.4,
              }
            });

            neuralTl.to(seq, {
              frame: frameCount - 1,
              snap: "frame",
              ease: "none",
              onUpdate: () => {
                const idx = Math.round(seq.frame);
                if (sequenceActivated) loadFrameWindow(idx);
                renderFrame(idx);
              },
              duration: 1
            }, 0);

            neuralTl.fromTo('.neural-headline',
              { y: 40, opacity: 0, filter: 'blur(8px)' },
              { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power2.out' },
              0.2
            );
            neuralTl.to('.neural-headline',
              { opacity: 0, filter: 'blur(8px)', duration: 0.2, ease: 'power2.in' },
              0.7
            );
            neuralTl.fromTo('.neural-subline',
              { y: 24, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' },
              0.3
            );
            neuralTl.to('.neural-subline',
              { opacity: 0, duration: 0.2 },
              0.8
            );
          }
        }
      }

      // Generic Reveals
      gsap.utils.toArray<HTMLElement>('.reveal-text').forEach((el) => {
        gsap.fromTo(el, 
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }
        );
      });

      gsap.utils.toArray<HTMLElement>('.parallax-card').forEach((el) => {
        gsap.fromTo(el,
          { y: 80, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }
        );
      });

      // Generic Reveals (removed fabricated 12,847 counter animation)

      // Color shifts MUST be declared AFTER pin-spacers (like neural-canvas)
      // so ScrollTrigger calculates their top/bottom positions accurately.
      ScrollTrigger.create({
        trigger: ".hero-section-wrapper",
        start: "top top",
        end: "bottom top",
        onLeave: () => {
          gsap.to('.nav-item', { color: "#111111", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(250, 250, 248, 0.88)", borderColor: "rgba(15, 16, 32, 0.1)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "#111111", color: "#FFFFFF", border: "1px solid transparent", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(0) hue-rotate(0deg)", duration: 0.15 });
        },
        onEnterBack: () => {
          gsap.to('.nav-item', { color: "#F5F0EB", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(10, 10, 13, 0.48)", borderColor: "rgba(255, 255, 255, 0.12)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "rgba(255, 255, 255, 0.12)", color: "#FFFFFF", border: "1px solid rgba(255, 255, 255, 0.22)", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(0) hue-rotate(0deg)", duration: 0.15 });
        }
      });
      ScrollTrigger.create({
        trigger: darkSectionRef.current,
        start: "top 65%",
        end: "bottom 50%",
        onEnter: () => {
          gsap.set(containerRef.current, { backgroundColor: "#0F0F0F", color: "#F5F0EB" });
          gsap.to('.nav-item', { color: "#F5F0EB", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(10, 10, 13, 0.72)", borderColor: "rgba(255, 255, 255, 0.14)", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(1) hue-rotate(180deg)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "#7C3AED", color: "#FFFFFF", border: "1px solid transparent", duration: 0.15 });
        },
        onLeaveBack: () => {
          gsap.set(containerRef.current, { backgroundColor: "#FAFAF8", color: "#111111" });
          gsap.to('.nav-item', { color: "#111111", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(250, 250, 248, 0.88)", borderColor: "rgba(15, 16, 32, 0.1)", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(0) hue-rotate(0deg)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "#111111", color: "#FFFFFF", border: "1px solid transparent", duration: 0.15 });
        },
      });
      ScrollTrigger.create({
        trigger: lightSectionRef.current,
        start: "top 55%",
        end: "bottom 50%",
        onEnter: () => {
          gsap.set(containerRef.current, { backgroundColor: "#FAFAF8", color: "#111111" });
          gsap.to('.nav-item', { color: "#111111", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(250, 250, 248, 0.88)", borderColor: "rgba(15, 16, 32, 0.1)", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(0) hue-rotate(0deg)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "#111111", color: "#FFFFFF", border: "1px solid transparent", duration: 0.15 });
        },
        onLeaveBack: () => {
          gsap.set(containerRef.current, { backgroundColor: "#0F0F0F", color: "#F5F0EB" });
          gsap.to('.nav-item', { color: "#F5F0EB", duration: 0.15 });
          gsap.to('.nav-links-pill', { backgroundColor: "rgba(10, 10, 13, 0.72)", borderColor: "rgba(255, 255, 255, 0.14)", duration: 0.15 });
          if (logoRef.current) gsap.to(logoRef.current, { filter: "invert(1) hue-rotate(180deg)", duration: 0.15 });
          gsap.to('.nav-button', { backgroundColor: "#7C3AED", color: "#FFFFFF", border: "1px solid transparent", duration: 0.15 });
        },
      });

      return () => {
        neuralObserver?.disconnect();
        window.removeEventListener('mousemove', handleMouseMove);
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FAFAF8] text-[#111111] [--padding:16px] md:[--padding:24px] lg:[--padding:32px]">
      {/* Inline SVG defining the custom rounded notch clip-path for responsive scaling */}
      <svg className="absolute w-0 h-0" width="0" height="0">
        <defs>
          <clipPath id="hero-clip-reveal" clipPathUnits="objectBoundingBox">
            <circle id="hero-reveal-circle" cx="0.5" cy="0.5" r="0" />
          </clipPath>
          <clipPath id="hero-clip-notched" clipPathUnits="objectBoundingBox">
            <path 
              id="hero-clip-path"
              d="
                M 0, 0.94
                L 0, 0.22
                C 0, 0.1869 0.0157, 0.16 0.035, 0.16
                L 0.165, 0.16
                C 0.1843, 0.16 0.20, 0.1331 0.20, 0.10
                L 0.20, 0.06
                C 0.20, 0.0269 0.2157, 0 0.235, 0
                L 0.965, 0
                C 0.9843, 0 1, 0.0269 1, 0.06
                L 1, 0.68
                C 1, 0.7131 0.9843, 0.74 0.965, 0.74
                L 0.695, 0.74
                C 0.6757, 0.74 0.66, 0.7669 0.66, 0.80
                L 0.66, 0.94
                C 0.66, 0.9731 0.6443, 1 0.625, 1
                L 0.035, 1
                C 0.0157, 1 0, 0.9731 0, 0.94
                Z
              " 
            />
          </clipPath>
        </defs>
      </svg>
      {/* Navigation */}
      <nav ref={navRef} className="fixed top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 lg:top-8 lg:left-8 lg:right-8 z-50 px-5 md:px-[8%] py-3.5 md:py-6 flex items-center justify-between transition-all duration-500">
        <div className="flex items-center gap-3 md:absolute md:left-[9.5%] md:top-[calc(8vh-0.16*var(--padding))] md:-translate-x-1/2 md:-translate-y-1/2 transition-all duration-500">
          <Image 
            ref={logoRef}
            src="/logo.svg" 
            alt="Psypher Logo" 
            width={180}
            height={48}
            className="h-8 md:h-12 w-auto invert hue-rotate-180 md:invert-0 md:hue-rotate-0 transition-all duration-500"
          />
        </div>
        <div className="hidden md:block flex-1" />
        {/* Mobile compact action */}
        <Link
          href="/assessment"
          className="md:hidden px-4 py-1.5 bg-white/10 hover:bg-white/20 text-[#F5F0EB] border border-white/20 rounded-full text-xs font-medium backdrop-blur-sm whitespace-nowrap transition-colors"
        >
          Start Assessment
        </Link>
        <div className="nav-links-pill hidden md:flex items-center gap-6 text-sm font-medium rounded-full px-4 py-1.5 bg-[#0A0A0D]/48 backdrop-blur-md border border-white/12 transition-colors">
          <a href="#how-it-works" className="nav-item text-white/90 hover:text-white transition-colors">How It Works</a>
          <a href="#pricing" className="nav-item text-white/90 hover:text-white transition-colors">Pricing</a>
          <Link 
            href="/assessment" 
            className="nav-button px-5 py-2 bg-white/12 hover:bg-white/22 text-white border border-white/22 rounded-full hover:scale-105 transition-transform backdrop-blur-sm"
          >
            Start Assessment
          </Link>
        </div>
      </nav>

      {/* Section 1: Hero Wrapper with carved-out underlay */}
      <div className="hero-section-wrapper relative bg-[#FAFAF8] w-full min-h-screen p-4 md:p-6 lg:p-8 flex flex-col items-stretch justify-stretch">
        {/* Underlay Content: Revealed in the carved-away notched spaces */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Subtle Tech Grid Pattern */}
          <div className="absolute inset-0 opacity-[0.01] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
        </div>

        {/* Section 1: Hero (Clipped) */}
        <div className="flex-1 flex flex-col items-stretch justify-stretch hero-reveal-wrap">
          <section 
            className="relative flex-1 flex flex-col justify-center overflow-hidden bg-[#0F0F0F] text-[#F5F0EB] z-10 transition-all duration-500 hero-clip-notched"
          >
            <div className="noise-overlay" />
            <Image
              src="/assets/hero-bg-poster.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              aria-hidden="true"
              className="object-cover object-right saturate-[0.72] contrast-[1.06] pointer-events-none z-0 opacity-75"
            />
            <video
              ref={heroVideoRef}
              loop
              muted
              playsInline
              preload="none"
              poster="/assets/hero-bg-poster.jpg"
              aria-hidden="true"
              className="hero-video absolute inset-0 w-full h-full object-cover object-right saturate-[0.72] contrast-[1.06] pointer-events-none z-0 opacity-0"
            />
            {/* Directional editorial scrim: crisp contrast on left & mobile right edge, clear sculptural face on desktop right */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#08080B]/92 via-[#08080B]/74 to-[#08080B]/48 md:via-[#08080B]/62 md:to-[#08080B]/18"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-t from-[#08080B]/70 via-transparent to-[#08080B]/35"
            />

            <div className="w-full relative z-10 px-8 md:pl-[20%] md:pr-[8%] lg:pl-[24%] lg:pr-[12%] pt-32 pb-16">
              <div className="max-w-4xl hero-content">
                <h1 className="hero-title text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter leading-[1.1] mb-8 flex flex-wrap gap-x-4">
                  {["What", "is", "your", "personality", "costing", "you?"].map((word, i) => (
                    <span key={i} className="inline-block overflow-hidden">
                      <span className="inline-block translate-y-[100%]">{word}</span>
                    </span>
                  ))}
                </h1>
                <p className="hero-desc text-xl md:text-2xl text-[#F5F0EB]/85 font-light max-w-2xl mb-12 leading-relaxed opacity-0">
                  A structured psychometric assessment covering Big Five traits, Dark Triad indicators, attachment patterns, and personal values. Complete in about 10 minutes.
                </p>
                <div className="hero-cta flex flex-col items-start gap-4 opacity-0">
                  <Link 
                    href="/assessment" 
                    className="inline-flex items-center justify-center px-8 py-4 bg-[#6D28D9] text-white text-base font-medium rounded-full hover:bg-[#5B21B6] active:scale-[0.98] transition-colors duration-300 group border border-white/10"
                  >
                    Get my free mini-report
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <p className="text-base text-[#F5F0EB]/60 font-normal">
                    No credit card required. Instant summary preview.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Purposeful editorial metadata tucked cleanly inside the bottom-right desktop notch */}
        <div className="hidden md:flex flex-col items-start justify-end gap-2.5 absolute bottom-10 right-12 lg:right-16 w-[28%] z-20 text-[#0F1020]">
          <div className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#0F1020]/60">
            54 items · ~10 min · 3 core scales · 7 modules
          </div>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0F1020] hover:text-[#6D28D9] transition-colors group"
          >
            <span>Explore frameworks</span>
            <ArrowRight className="w-4 h-4 rotate-90 group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>
      </div>

      {/* Section 2: How It Works */}
      <section id="how-it-works" className="py-32 px-4 md:px-8 lg:px-12 max-w-[1440px] mx-auto relative overflow-hidden">

        <div className="hiw-header mb-20 text-center relative z-10">
          <span className="text-xs font-bold tracking-[0.3em] uppercase text-[#7C3AED] mb-4 block">How It Works</span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-black">Seven dossier modules. Clear provenance.</h2>
          <p className="text-sm text-zinc-600 mt-4 max-w-2xl mx-auto leading-relaxed">
            Three directly administered self-report scales (54 items) plus optional communication scenarios produce seven structured modules — each labeled as directly assessed, derived interpretation, or illustrative model.
          </p>
        </div>
        
        {/* Row 1: 3 cards (Personality Architecture, Shadow Profile, Connection Blueprint) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6 relative z-10">
          {/* Card 1: Personality Architecture */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-12 lg:col-span-4 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-70 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/40 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/30 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/30 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">01</span>
                <div className="px-2 py-0.5 border border-black/[0.08] rounded-full text-[7.5px] font-bold text-black/40 uppercase tracking-widest bg-[#F5F5F3] whitespace-nowrap">
                  THE BIG FIVE ARCHITECTURE
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Personality Architecture</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                The baseline of your psychological foundation. Reveals how you process information, manage stress, and interact with your environment.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <circle cx="50" cy="50" r="30" strokeDasharray="3 3" />
                  <line x1="50" y1="50" x2="20" y2="20" />
                  <circle cx="20" cy="20" r="2" fill="currentColor" />
                  <line x1="50" y1="50" x2="80" y2="20" />
                  <circle cx="80" cy="20" r="2" fill="currentColor" />
                  <line x1="50" y1="50" x2="15" y2="50" />
                  <circle cx="15" cy="50" r="2" fill="currentColor" />
                  <line x1="50" y1="50" x2="85" y2="50" />
                  <circle cx="85" cy="50" r="2" fill="currentColor" />
                  <line x1="50" y1="50" x2="30" y2="80" />
                  <circle cx="30" cy="80" r="2" fill="currentColor" />
                  <line x1="50" y1="50" x2="70" y2="80" />
                  <circle cx="70" cy="80" r="2" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-01-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[160%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 25px), -50%)' }}
                alt="Trait Map Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Trait Map
              </span>
            </div>
          </div>

          {/* Card 2: Shadow Profile */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-12 lg:col-span-4 h-auto lg:min-h-[148px] group">

            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">02</span>
                <div className="px-2 py-0.5 border border-black/[0.08] rounded-full text-[7.5px] font-bold text-black/40 uppercase tracking-widest bg-[#F5F5F3] whitespace-nowrap">
                  THE DARK TRIAD
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Shadow Profile</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                Self-report indicators for Machiavellianism, Narcissism, and Psychopathy. Review where strategic habits create blind spots.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <path d="M15 20 H40 V80" />
                  <circle cx="15" cy="20" r="2" fill="currentColor" />
                  <circle cx="40" cy="80" r="2" fill="currentColor" />
                  <path d="M85 20 H60 V80" />
                  <circle cx="85" cy="20" r="2" fill="currentColor" />
                  <circle cx="60" cy="80" r="2" fill="currentColor" />
                  <line x1="20" y1="50" x2="80" y2="50" strokeDasharray="2 2" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-02-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[160%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 22px), -48%)' }}
                alt="Shadow Signals Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Shadow Signals
              </span>
            </div>
          </div>

          {/* Card 3: Connection Blueprint */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-12 lg:col-span-4 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-50 group-hover:opacity-85 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/25 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/20 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/20 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">03</span>
                <div className="px-2 py-0.5 border border-black/[0.08] rounded-full text-[7.5px] font-bold text-black/40 uppercase tracking-widest bg-[#F5F5F3] whitespace-nowrap">
                  ATTACHMENT STYLE
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Connection Blueprint</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                Decodes your primary relationship script. Understand the patterns you attract. Master your interpersonal dynamics.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <path d="M20 35 L50 65 L80 35" />
                  <circle cx="20" cy="35" r="2.5" fill="currentColor" />
                  <circle cx="50" cy="65" r="2.5" fill="currentColor" />
                  <circle cx="80" cy="35" r="2.5" fill="currentColor" />
                  <path d="M50 35 V65" strokeDasharray="3 3" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-03-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[165%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 22px), -50%)' }}
                alt="Trust Pattern Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Trust Pattern
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: 24-column Grid Container to handle custom card widths */}
        <div className="grid grid-cols-1 md:grid-cols-24 gap-6 mb-6 relative z-10">
          {/* Card 4: Cognitive Wiring */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-24 lg:col-span-7 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-70 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/40 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/30 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/30 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">04</span>
                <div className="px-2 py-0.5 border border-violet-500/20 rounded-full text-[7.5px] font-bold text-violet-700 uppercase tracking-widest bg-violet-50 whitespace-nowrap">
                  DERIVED · FROM BIG FIVE
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Cognitive Wiring</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                Maps your internal processing hardware. Discover how you perceive complexity. Measure your cognitive endurance.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <path d="M25 20 V80 L50 55 H80" />
                  <circle cx="25" cy="20" r="2" fill="currentColor" />
                  <circle cx="80" cy="55" r="2" fill="currentColor" />
                  <circle cx="50" cy="55" r="2" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-04-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[170%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 15px), -46%)' }}
                alt="Decision Style Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Decision Style
              </span>
            </div>
          </div>

          {/* Card 5: Core Drivers */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-24 lg:col-span-5 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-40 group-hover:opacity-75 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/20 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/15 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/15 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[50%] to prevent overlap) */}
            <div className="w-full pr-[50%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">05</span>
                <div className="px-2 py-0.5 border border-violet-500/20 rounded-full text-[7.5px] font-bold text-violet-700 uppercase tracking-widest bg-violet-50 whitespace-nowrap">
                  DERIVED HEURISTIC
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Core Drivers</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                Identifies the values dictating your priorities. Discover what motivates you. Act when stakes are highest.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <rect x="25" y="25" width="50" height="50" rx="3" transform="rotate(45 50 50)" />
                  <line x1="15" y1="50" x2="85" y2="50" />
                  <line x1="50" y1="15" x2="50" y2="85" />
                  <circle cx="50" cy="15" r="2" fill="currentColor" />
                  <circle cx="50" cy="85" r="2" fill="currentColor" />
                  <circle cx="15" cy="50" r="2" fill="currentColor" />
                  <circle cx="85" cy="50" r="2" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/core-drivers-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[165%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 30px), -50%)' }}
                alt="Value Drivers Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Value Drivers
              </span>
            </div>
          </div>

          {/* Card 6: Response Framing Profile */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-24 lg:col-span-5 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-70 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/40 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/30 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/30 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[50%] to prevent overlap) */}
            <div className="w-full pr-[50%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">06</span>
                <div className="px-2 py-0.5 border border-emerald-600/20 rounded-full text-[7.5px] font-bold text-emerald-800 uppercase tracking-widest bg-emerald-50 whitespace-nowrap">
                  OPTIONAL SCENARIOS
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Response Framing Profile</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                Structured preference analysis of your communication style. Uncover emotional subtext — status signaling. Read the cognitive transparency.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <path d="M20 50 C 35 25, 65 25, 80 50" strokeDasharray="2 2" />
                  <path d="M20 50 C 35 75, 65 75, 80 50" />
                  <circle cx="20" cy="50" r="2" fill="currentColor" />
                  <circle cx="80" cy="50" r="2" fill="currentColor" />
                  <circle cx="50" cy="38" r="2" fill="currentColor" />
                  <circle cx="50" cy="62" r="2" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-05-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[165%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 30px), -50%)' }}
                alt="Language Signals Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Language Signals
              </span>
            </div>
          </div>

          {/* Card 7: Resilience Index */}
          <div className="hiw-card p-3.5 lg:p-[14px] border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden md:col-span-24 lg:col-span-7 h-auto lg:min-h-[148px] group">
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-70 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/40 blur-[40px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/30 blur-[40px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/30 blur-[40px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[120px] min-w-0 relative z-10">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-base lg:text-lg font-light text-black/15 tracking-tight font-sans leading-none">07</span>
                <div className="px-2 py-0.5 border border-violet-500/20 rounded-full text-[7.5px] font-bold text-violet-700 uppercase tracking-widest bg-violet-50 whitespace-nowrap">
                  DERIVED · RESILIENCE
                </div>
              </div>
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold text-black mb-0.5 tracking-tight leading-tight">Resilience Index</h3>
              <p className="text-[9.5px] lg:text-[10px] xl:text-[10.5px] text-black/50 leading-snug font-normal">
                A benchmark of psychological durability. Measure your stress-response markers. Track your wellbeing stability.
              </p>
            </div>

            {/* Right Column: Absolute-positioned Graphic & Label */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <path d="M10 50 H 30 L 38 25 L 46 75 L 54 40 L 60 60 L 66 50 H 90" strokeWidth="1" />
                  <circle cx="10" cy="50" r="2" fill="currentColor" />
                  <circle cx="90" cy="50" r="2" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-24 h-24 rounded-full bg-[#7C3AED]/5 blur-[20px] pointer-events-none z-0" />
              {/* 3D Image */}
              <Image 
                src="/assets/card-06-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[165%] w-auto max-w-none object-contain z-10 hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 28px), -50%)' }}
                alt="Stress Response Graphic" 
                width={300}
                height={300}
              />
              {/* Label */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-white/80 backdrop-blur-sm border border-black/[0.08] rounded-full text-[9px] font-semibold text-black/60 tracking-normal font-sans z-20 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                Stress Response
              </span>
            </div>
          </div>
        </div>

        {/* Row 3 CTA: centered spanning 10 columns and starting at column 8 in a 24-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-24 gap-6 mb-6 relative z-10">
          <Link 
            href="/assessment" 
            className="hiw-card border border-[#E8E4F3] rounded-[24px] bg-white/95 backdrop-blur-md p-3.5 lg:p-[14px] flex flex-col md:flex-row items-center justify-between shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_15px_45px_rgb(124,58,237,0.04)] relative overflow-hidden group md:col-span-24 lg:col-span-10 lg:col-start-8 h-auto lg:min-h-[125px]"
          >
            {/* Animated Lumen-style Mesh Gradient Container */}
            <div className="absolute right-0 top-0 bottom-0 w-[55%] overflow-hidden z-0 pointer-events-none rounded-r-[24px] opacity-75 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] rounded-full bg-[#7C3AED]/15 blur-[45px] animate-blob-1" />
              <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] rounded-full bg-[#EC4899]/12 blur-[45px] animate-blob-2" />
              <div className="absolute top-[20%] right-[-10%] w-[100%] h-[100%] rounded-full bg-[#06B6D4]/12 blur-[45px] animate-blob-3" />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent z-[1]" />
            </div>
            {/* Left Column: Text (pr-[42%] to prevent overlap) */}
            <div className="w-full pr-[42%] flex flex-col justify-center min-h-[97px] min-w-0 pl-4 relative z-10">
              <h3 className="text-xs lg:text-[12px] xl:text-[13px] font-bold tracking-tight text-black mb-0.5 leading-tight">
                Generate Your Detailed Dimension Report
              </h3>
              <p className="text-[10px] lg:text-[10.5px] xl:text-[11px] text-black/45 font-medium">
                Private Report / Report Preview CTA
              </p>
            </div>
            
            {/* Right Column: Absolute-positioned Graphic */}
            <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none z-10">
              {/* Circuit board SVG background */}
              <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
                <svg className="w-full h-full text-[#7C3AED]/8" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.75">
                  <rect x="40" y="40" width="120" height="120" rx="8" strokeDasharray="3 3" />
                  <path d="M20 100 H 180" />
                  <path d="M100 20 V 180" />
                  <circle cx="100" cy="100" r="3" fill="currentColor" />
                </svg>
              </div>
              {/* Glow effect */}
              <div className="absolute w-28 h-28 rounded-full bg-[#7C3AED]/5 blur-[25px] pointer-events-none z-0" />
              <Image 
                src="/assets/card-07-transparent.png" 
                className="absolute top-1/2 left-1/2 h-[170%] w-auto max-w-none object-contain z-10 group-hover:scale-105 transition-transform duration-500" 
                style={{ transform: 'translate(calc(-50% + 20px), -48%)' }}
                alt="Report Dossier Graphic" 
                width={300}
                height={300}
              />
            </div>
          </Link>
        </div>
      </section>

      {/* Section 2.5: The Neural Reveal (Pure CSS Sticky Track — Zero CLS pin-spacer mutation) */}
      <div
        ref={neuralTrackRef}
        className="relative bg-[#0F0F0F] h-screen md:h-[280vh]"
      >
        <section
          ref={neuralSectionRef}
          className="sticky top-0 h-screen flex items-center justify-center bg-[#0F0F0F] overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <canvas
              id="neural-canvas"
              width={854}
              height={480}
              className="w-full h-full object-cover opacity-80 block"
            />
            <div className="absolute inset-0 bg-black/40 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F0F] via-transparent to-[#0F0F0F]" />
            <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#0F0F0F] via-[#0F0F0F]/95 to-transparent" />
          </div>

          <div className="relative z-10 text-center max-w-4xl px-8 space-y-12">
            <h2 className="neural-headline text-5xl md:text-8xl font-bold tracking-tighter text-[#F5F0EB]">
              Your decisions aren&apos;t random<span className="text-[#7C3AED]">.</span>
            </h2>
            <p className="neural-subline text-xl md:text-2xl text-gray-400 font-light leading-relaxed max-w-2xl mx-auto">
              Psypher maps your self-reported traits, attachment tendencies, and scenario framing patterns into one structured personal dossier.
            </p>
          </div>
        </section>
      </div>

      {/* Section 3: The Agitation (Dark Mode Trigger) */}
      <section ref={darkSectionRef} className="bg-[#0F0F0F] text-[#F5F0EB] py-32 px-8 md:px-16 lg:px-24 min-h-screen flex flex-col justify-center relative overflow-hidden">
        <div className="max-w-7xl w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8">
          <div className="lg:col-span-7 relative z-10">
            <span className="agitation-text text-sm font-bold tracking-widest uppercase text-[#7C3AED] mb-4 block">The Hidden Tax</span>
            <h2 className="agitation-text text-5xl md:text-7xl font-bold tracking-tighter mb-12">You are flying blind.</h2>
            
            <div className="space-y-8 text-xl md:text-2xl text-gray-400 leading-relaxed font-light max-w-2xl">
              <p className="agitation-text">
                You are working hard. You are putting in the hours. You are trying to say the right things in the right meetings.
              </p>
              <p className="agitation-text">
                But you keep hitting a ceiling. You watch people with half your talent get the promotions, the funding, and the relationships you want. You do not understand your own psychological wiring, which means you cannot control how others perceive you.
              </p>
              <p className="agitation-text text-[#F5F0EB] font-medium">
                Unexamined habits shape your spending, your influence, and your calm under pressure.
              </p>
            </div>
          </div>

          {/* Showcase CrystalizedBall Orb (Dark Theme — LazyMounted below the fold) */}
          <div
            aria-hidden="true"
            className="lg:col-span-5 flex items-center justify-center pointer-events-none"
          >
            <LazyMount
              rootMargin="600px 0px"
              skipWhenReducedMotion
              className="w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] lg:w-[540px] lg:h-[540px] xl:w-[600px] xl:h-[600px] shrink-0"
            >
              <CrystalizedBall
                preset="plasma"
                theme="dark"
                color="#7c3aed"
                size={0.7}
                crackle={0}
                fill={0.5}
                interactive
                hoverStrength={0.7}
              />
            </LazyMount>
          </div>
        </div>
      </section>

      {/* Section 4: Report Preview */}
      <section className="bg-[#0F0F0F] text-[#F5F0EB] pt-44 pb-32 px-8 md:px-24 overflow-hidden relative">
        <LazyMount
          rootMargin="700px 0px"
          className="absolute inset-0 z-[5] pointer-events-none"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.82) 15%, black 28%)',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.82) 15%, black 28%)',
            }}
          >
            <LaserFlow
              surfaceRef={reportCardRef}
              beamPosition={0.6}
              beamRelativeToSurface={0.82}
              color="#410abe"
              intensity={1.75}
              flare={1.45}
              spread={1.05}
              spill={1}
              fog={0.2}
              dust={1.5}
              revealRadius={220}
              revealOpacity={0.6}
              intro={false}
              dpr={1.5}
            />
          </div>
        </LazyMount>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 relative z-10">
          <div className="flex-1 report-text">
            <span className="text-sm font-bold tracking-widest uppercase text-[#A78BFA] mb-4 block">Your Deep Report</span>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 text-[#F5F0EB]">A direct look at how you operate.</h2>
            <p className="text-sm text-zinc-400 max-w-md mb-8 leading-relaxed">
              Every score, chart, and summary below is generated live from one fixed synthetic fixture — inspect how Psypher distinguishes measured scales from derived insights before starting.
            </p>
            <Link 
              href="/assessment" 
              className="inline-flex items-center justify-center px-8 py-4 bg-[#7C3AED] text-white font-medium rounded-full hover:bg-[#6D28D9] transition-colors shadow-lg shadow-violet-950/50"
            >
              Read your full report
            </Link>
          </div>
          <div className="flex-1 w-full report-card relative">
            <div 
              ref={reportCardRef}
              className="relative w-full aspect-[4/5] bg-[#141418] rounded-2xl border border-white/10 p-7 sm:p-8 shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center gap-3 mb-6 relative z-20">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-[11px] font-mono tracking-[0.16em] text-[#C4B5FD] font-semibold truncate">
                    {MARKETING_SAMPLE_META.reportId}
                  </div>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[9px] font-mono uppercase tracking-wider text-zinc-300 whitespace-nowrap">
                    {MOCKUP_LAYERS[activeLayerIndex].provenanceLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-full px-2 py-1 select-none pointer-events-auto shrink-0">
                  {MOCKUP_LAYERS.map((layer, idx) => (
                    <button
                      key={layer.id}
                      type="button"
                      aria-label={`Show ${layer.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveLayerIndex(idx);
                      }}
                      className={cn(
                        "w-4 h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                        activeLayerIndex === idx ? "bg-[#8B5CF6]" : "bg-zinc-600 hover:bg-zinc-400"
                      )}
                      title={layer.title}
                    />
                  ))}
                </div>
              </div>
              
              <div className="mb-6 h-[215px] relative">
                <RadarChartSection isActive={activeLayerIndex === 0} />
                <RingChartSection isActive={activeLayerIndex === 1} />
                <ProgressBarSection isActive={activeLayerIndex === 2} />
              </div>

              <div className="flex-1 relative overflow-hidden">
                <h4 className="text-[11px] font-bold tracking-[0.18em] text-[#A78BFA] mb-2 uppercase" key={`title-${activeLayerIndex}`}>
                  {MOCKUP_LAYERS[activeLayerIndex].title}
                </h4>
                <div className="space-y-3">
                  <p className="text-[13px] leading-relaxed text-zinc-100 font-medium" key={`desc-${activeLayerIndex}`}>
                    {MOCKUP_LAYERS[activeLayerIndex].desc}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-400">
                    {MOCKUP_LAYERS[activeLayerIndex].note}
                  </p>
                  <div className="pt-2 pb-10 sm:pl-24 space-y-2 opacity-60 blur-[1.2px] select-none border-t border-white/10">
                    <p className="text-[11px] leading-relaxed text-zinc-300">
                      Unlocked dossier includes: Relational Attachment Blueprint, Value Orientation Estimate, Pressure Response Contrast, and Practical Weekly Experiments.
                    </p>
                    <p className="text-[11px] leading-relaxed text-zinc-400">
                      Every section carries published reliability bounds and explicit measurement provenance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#141418] via-[#141418]/75 to-transparent pointer-events-none flex items-end justify-end pb-7 pr-7">
                <Link
                  href="/report?demo=true"
                  className="relative group pointer-events-auto cursor-pointer z-30"
                >
                  <span className="relative flex items-center gap-2.5 px-5 py-2 bg-[#0A0A0D]/90 border border-white/15 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C4B5FD] shadow-2xl transition-colors duration-200 group-hover:border-[#8B5CF6]/60 group-hover:text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                    Inspect Sample Dossier
                  </span>
                </Link>
              </div>
            </div>
            
            {/* Nano Banana 3 — L1 Obsidian Clearance Lock (anchored clear of teaser copy) */}
            <Image 
              src="/assets/prestige/locks/lock-l1-obsidian-alpha.webp" 
              alt="Obsidian clearance lock sculpture"
              width={172}
              height={272}
              className="hidden sm:block absolute -left-20 -bottom-14 w-[144px] md:w-[168px] h-auto object-contain pointer-events-none z-30 floating-lock transition-transform duration-500"
              style={{ filter: 'drop-shadow(0 22px 32px rgba(0,0,0,0.82)) drop-shadow(0 0 18px rgba(109,40,217,0.24))' }}
            />
          </div>
        </div>
      </section>

      {/* Section 5: Social Proof (Light Mode Trigger) */}
      <section ref={lightSectionRef} className="py-32 px-8 md:px-24 bg-[#FAFAF8] text-[#111111]">
        <div className="max-w-7xl mx-auto">
          {/* Prestige Editorial Moment: Before Assessment (Authority, Curiosity, Trust) */}
          <div className="grid md:grid-cols-12 gap-12 items-center mb-24 p-8 md:p-12 rounded-3xl bg-[#0A0A0A] text-white border border-white/10 shadow-2xl">
            <div className="md:col-span-5 relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10">
              <Image
                src="/assets/prestige/moment-authority-monolith.jpg"
                alt="Smoked obsidian glass prism representing psychometric analytical clarity"
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="md:col-span-7 space-y-5">
              <span className="text-[10px] font-mono tracking-[0.4em] uppercase text-purple-300 font-bold block">
                Psychometric Intelligence Platform
              </span>
              <h3
                className="text-3xl md:text-5xl font-normal tracking-tight leading-tight text-white"
                style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
              >
                Your Personal Intelligence Dossier — built on behavioral evidence, not vague labels.
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-xl">
                Three directly assessed scales (54 items) plus optional scenarios paired with derived interpretations, Reference-Based Uncertainty Bands, and an illustrative Pressure Response Contrast model.
              </p>
              <Link
                href="/assessment?tier=dossier"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-mono text-xs font-bold uppercase tracking-[0.2em] transition-colors"
              >
                Begin Assessment
              </Link>
            </div>
          </div>
          <div className="text-center mb-16">
            <span className="text-sm font-bold tracking-widest uppercase text-[#6D28D9] mb-4 block reveal-text">Evidence Before Purchase</span>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter reveal-text">Transparent methodology. Inspect a sample dossier.</h2>
            <p className="text-gray-600 text-base mt-6 max-w-2xl mx-auto leading-relaxed">
              We do not publish synthetic testimonials or unverified user counters. Review the actual scoring architecture and explore a complete synthetic demonstration report before taking the assessment.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            <div className="parallax-card p-8 bg-white rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#6D28D9]">Measured vs. Derived</div>
              <h3 className="text-xl font-semibold tracking-tight">Explicit Provenance</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Every dossier distinguishes directly administered scales (BFI-2-S, DTDD, AAS-12, scenario choices) from derived heuristics and illustrative contrast views.
              </p>
            </div>
            <div className="parallax-card p-8 bg-white rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#6D28D9]">Non-Diagnostic Scope</div>
              <h3 className="text-xl font-semibold tracking-tight">Uncertainty Bands</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Scores display Reference-Based Uncertainty Bands derived from published reliability literature — not clinical diagnoses or internal normative claims.
              </p>
            </div>
            <div className="parallax-card p-8 bg-white rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#6D28D9]">Privacy Architecture</div>
              <h3 className="text-xl font-semibold tracking-tight">No Subscriptions</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Reports are protected by signed HttpOnly sessions and high-entropy hashed credentials. One-time purchases only — zero auto-renewing trial traps.
              </p>
            </div>
          </div>
          
          <div className="text-center reveal-text">
            <Link
              href="/report?demo=true"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full border border-[#08080B]/20 bg-white hover:border-[#6D28D9] text-[#08080B] font-mono text-xs font-bold uppercase tracking-[0.2em] transition-colors"
            >
              Inspect Synthetic Sample Dossier
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Pricing */}
      <section id="pricing" className="relative py-32 px-8 md:px-24 bg-[#FAFAF8] text-[#111111] overflow-hidden">
        <LazyMount
          rootMargin="600px 0px"
          skipWhenReducedMotion
          className="absolute inset-0 z-0 pointer-events-none opacity-90"
        >
          <GlassCoins
            colors={['#937cc4', '#bb00ce']}
            backgroundColor="#fafaf8"
            count={10}
            size={0.36}
            thickness={0.22}
            bevel={0.3}
            ior={1.45}
            dispersion={0.5}
          />
        </LazyMount>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <span className="block text-[#7C3AED] text-xs font-bold tracking-[0.4em] uppercase mb-4">One-Time Payment</span>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter reveal-text">Choose the depth you are ready for.</h2>
            <p className="text-gray-600 text-sm mt-6 max-w-md mx-auto">No subscriptions. No recurring charges. Pay once, keep your report forever.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Tier 1 */}
            <div className="parallax-card p-8 bg-white/[0.94] rounded-2xl border border-gray-200/90 flex flex-col shadow-sm">
              <h3 className="text-2xl font-bold mb-2">Basic Report</h3>
              <div className="text-4xl font-bold mb-6">Free</div>
              <p className="text-gray-600 mb-8 flex-1">See the surface. Your Big Five personality at a glance.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Core OCEAN Profile</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Facet Summaries</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Dominant Trait Analysis</li>
              </ul>
              <Link href="/assessment" className="w-full py-3 text-center border border-gray-300 rounded-full font-medium hover:bg-gray-50 transition-colors">
                Start Free Analysis
              </Link>
            </div>
            
            {/* Tier 2 (Highlighted) */}
            <div className="parallax-card p-8 bg-[#0F0F0F] text-[#F5F0EB] rounded-2xl border border-gray-800 flex flex-col relative transform md:-translate-y-4 shadow-2xl">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#7C3AED] text-white px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold mb-2">The Deep Report</h3>
              <div className="text-4xl font-bold mb-6">$29</div>
              <p className="text-gray-400 mb-8 flex-1">Three directly assessed scales plus four derived & contrast modules — labeled transparently.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Dark Triad Decoding</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Attachment Style Map</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Cognitive Mechanics</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Operational Vulnerability Analysis</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Schwartz Value Profile</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Conflict Strategy</li>
              </ul>
              <Link href="/assessment?tier=deep" className="w-full py-3 text-center bg-[#7C3AED] text-white rounded-full font-medium hover:bg-[#6D28D9] transition-colors">
                Decode This Person — $29
              </Link>
            </div>
            
            {/* Tier 3 */}
            <div className="parallax-card p-8 bg-white/[0.94] rounded-2xl border border-gray-200/90 flex flex-col shadow-sm">
              <h3 className="text-2xl font-bold mb-2">Compatibility Report</h3>
              <div className="text-4xl font-bold mb-6">$39</div>
              <p className="text-gray-600 mb-8 flex-1">Two minds. One verdict. See what happens when two personalities collide.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Two Full Deep Reports</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Friction Points Map</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Power Dynamics Analysis</li>
                <li className="flex items-center gap-3 text-sm"><Check className="w-4 h-4 text-[#7C3AED]" /> Resolution Blueprints</li>
              </ul>
              <Link href="/assessment?tier=compatibility" className="w-full py-3 text-center border border-gray-300 rounded-full font-medium hover:bg-gray-50 transition-colors">
                Compare Two People — $39
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Final CTA & Footer */}
      <section className="py-32 px-8 md:px-24 bg-[#0F0F0F] text-[#F5F0EB] text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 reveal-text">Ready to decode your psychology?</h2>
          <p className="text-xl text-gray-400 mb-12 reveal-text">The cost of staying stuck is far greater than $29.</p>
          <Link 
            href="/assessment" 
            className="inline-flex items-center justify-center px-10 py-5 bg-[#7C3AED] text-white font-medium rounded-full hover:bg-[#6D28D9] transition-colors text-lg reveal-text"
          >
            Start my free assessment
          </Link>
        </div>
        
        <footer className="mt-32 pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Image 
              ref={footerLogoRef}
              src="/logo.svg" 
              alt="Psypher Logo" 
              width={120}
              height={32}
              className="h-8 md:h-10 w-auto" 
            />
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms</Link>
            <Link href="/refunds" className="hover:text-gray-300 transition-colors">Refunds</Link>
            <Link href="/restore" className="hover:text-gray-300 transition-colors">Restore Access</Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
