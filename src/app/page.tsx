import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import LandingInteractiveClient from '@/components/landing/LandingInteractiveClient';

export default function LandingPage() {
  return (
    <div id="landing-root" className="min-h-screen bg-[#FAFAF8] text-[#111111] [--padding:16px] md:[--padding:24px] lg:[--padding:32px]">
      <link
        rel="preload"
        as="image"
        href="/assets/hero-bg-poster-mobile.webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/assets/hero-bg-poster-desktop.webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />

      {/* Inline SVG defining the custom rounded notch clip-path for responsive scaling */}
      <svg className="absolute w-0 h-0" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="hero-clip-reveal" clipPathUnits="objectBoundingBox">
            <circle id="hero-reveal-circle" cx="0.5" cy="0.5" r="1.5" />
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

      {/* Navigation (zero-hydration SSR shell; GSAP enhances scroll contrast) */}
      <nav className="fixed top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 lg:top-8 lg:left-8 lg:right-8 z-50 px-5 md:px-[8%] py-3.5 md:py-6 flex items-center justify-between transition-all duration-500">
        <div className="flex items-center gap-3 md:absolute md:left-[9.5%] md:top-[calc(8vh-0.16*var(--padding))] md:-translate-x-1/2 md:-translate-y-1/2 transition-all duration-500">
          <Image
            id="hero-logo"
            src="/logo.webp"
            alt="Psypher Logo"
            width={180}
            height={48}
            className="h-8 md:h-12 w-auto invert hue-rotate-180 md:invert-0 md:hue-rotate-0 transition-all duration-500"
          />
        </div>
        <div className="hidden md:block flex-1" />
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

      {/* Section 1: Pure Server Component Hero */}
      <div className="hero-section-wrapper relative bg-[#FAFAF8] w-full min-h-screen p-4 md:p-6 lg:p-8 flex flex-col items-stretch justify-stretch">
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 opacity-[0.01] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
        </div>

        <div className="flex-1 flex flex-col items-stretch justify-stretch hero-reveal-wrap">
          <section className="relative flex-1 flex flex-col justify-center overflow-hidden bg-[#0F0F0F] text-[#F5F0EB] z-10 hero-clip-notched">
            <div className="noise-overlay" />
            <picture className="pointer-events-none">
              <source
                media="(max-width: 767px)"
                srcSet="/assets/hero-bg-poster-mobile.webp"
                type="image/webp"
              />
              <source
                media="(min-width: 768px)"
                srcSet="/assets/hero-bg-poster-desktop.webp"
                type="image/webp"
              />
              <img
                src="/assets/hero-bg-poster.jpg"
                alt=""
                fetchPriority="high"
                decoding="sync"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-right md:saturate-[0.72] md:contrast-[1.06] pointer-events-none z-0 opacity-75"
              />
            </picture>
            <video
              loop
              muted
              playsInline
              preload="none"
              aria-hidden="true"
              className="hero-video absolute inset-0 w-full h-full object-cover object-right saturate-[0.72] contrast-[1.06] pointer-events-none z-0 opacity-0"
            />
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
                    <span key={i} className="inline-block">
                      <span className="inline-block">{word}</span>
                    </span>
                  ))}
                </h1>
                <p className="hero-desc text-xl md:text-2xl text-[#F5F0EB]/85 font-light max-w-2xl mb-12 leading-relaxed">
                  A structured psychometric assessment covering Big Five traits, Dark Triad indicators, attachment patterns, and personal values. Complete in about 10 minutes.
                </p>
                <div className="hero-cta flex flex-col items-start gap-4">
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

      {/* Sections 2-7 & Progressive Interactivity */}
      <LandingInteractiveClient />
    </div>
  );
}
