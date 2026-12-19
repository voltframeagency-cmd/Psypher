import React from "react";
import { Compass, Zap, Scale, History, Heart } from "lucide-react";

// Custom Coded Minimalist SVGs for 5 Schwartz Dimensions
export const HedonismIcon = ({ size = 24, className = "", ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    className={`stroke-current fill-none stroke-[1.5] ${className}`} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M12 2a10 10 0 0 0-10 10c0 5.5 4.5 10 10 10s10-4.5 10-10" />
    <path d="M18.4 12c.9-1.8.6-4.1-1-5.7-1.6-1.6-3.9-1.9-5.7-1" />
    <path d="M12.4 18c-.9 1.8-.6 4.1 1 5.7 1.6 1.6 3.9 1.9 5.7 1" className="opacity-40" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const PowerIcon = ({ size = 24, className = "", ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    className={`stroke-current fill-none stroke-[1.5] ${className}`} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" fill="currentColor" fillOpacity="0.15" />
    <path d="M5 20h14" strokeWidth="1.5" />
    <circle cx="12" cy="14" r="1" />
  </svg>
);

export const AchievementIcon = ({ size = 24, className = "", ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    className={`stroke-current fill-none stroke-[1.5] ${className}`} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16M10 14.66V17h4v-2.34M12 4v10.5" />
    <path d="M8 4h8v6a4 4 0 0 1-8 0V4z" fill="currentColor" fillOpacity="0.15" />
  </svg>
);

export const SecurityIcon = ({ size = 24, className = "", ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    className={`stroke-current fill-none stroke-[1.5] ${className}`} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 6v11" strokeDasharray="2 2" />
    <circle cx="12" cy="11" r="3" />
  </svg>
);

export const UniversalismIcon = ({ size = 24, className = "", ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    className={`stroke-current fill-none stroke-[1.5] ${className}`} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="currentColor" fillOpacity="0.05" />
    <path d="M2 12h20" />
  </svg>
);

export const SCHWARTZ_MAP: Record<string, { label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { size?: number }>; desc: string }> = {
  SelfDirection: { label: "Self-Direction", icon: Compass, desc: "Prioritizes intellectual autonomy, creative agency, and independent strategy." },
  Stimulation: { label: "Stimulation", icon: Zap, desc: "Driven by novelty, dynamic challenges, and high-velocity environments." },
  Hedonism: { label: "Hedonism", icon: HedonismIcon, desc: "Values sensory gratification, experiential flow, and work-life harmony." },
  Achievement: { label: "Achievement", icon: AchievementIcon, desc: "Motivated by competence demonstration, outperformance, and recognition." },
  Power: { label: "Power", icon: PowerIcon, desc: "Focuses on authority, status indicators, and hierarchical leverage." },
  Security: { label: "Security", icon: SecurityIcon, desc: "Prioritizes risk mitigation, stability, and long-term safety protocols." },
  Conformity: { label: "Conformity", icon: Scale, desc: "Values compliance with collective norms, predictability, and alignment." },
  Tradition: { label: "Tradition", icon: History, desc: "Respects established workflows, institutional memory, and proven rules." },
  Benevolence: { label: "Benevolence", icon: Heart, desc: "Optimizes for close-team welfare, high-trust collaboration, and support." },
  Universalism: { label: "Universalism", icon: UniversalismIcon, desc: "Focuses on systemic impact, equity, and broad-scale welfare." }
};

export const SCHWARTZ_QUADRANTS = [
  {
    id: "openness",
    label: "Openness to Change",
    description: "Motivations to pursue novelty, intellectual independence, and dynamic action.",
    color: "#a855f7",
    bgLight: "rgba(168, 85, 247, 0.05)",
    borderHover: "hover:border-purple-500/30",
    borderActive: "border-purple-500/40",
    shadow: "rgba(168, 85, 247, 0.15)",
    keys: ["SelfDirection", "Stimulation", "Hedonism"]
  },
  {
    id: "enhancement",
    label: "Self-Enhancement",
    description: "Motivations for personal success, dominance, prestige, and influence.",
    color: "#f43f5e",
    bgLight: "rgba(244, 63, 94, 0.05)",
    borderHover: "hover:border-rose-500/30",
    borderActive: "border-rose-500/40",
    shadow: "rgba(244, 63, 94, 0.15)",
    keys: ["Achievement", "Power"]
  },
  {
    id: "conservation",
    label: "Conservation",
    description: "Motivations for order, self-restriction, security, and preservation of past structures.",
    color: "#06b6d4",
    bgLight: "rgba(6, 182, 212, 0.05)",
    borderHover: "hover:border-cyan-500/30",
    borderActive: "border-cyan-500/40",
    shadow: "rgba(6, 182, 212, 0.15)",
    keys: ["Security", "Conformity", "Tradition"]
  },
  {
    id: "transcendence",
    label: "Self-Transcendence",
    description: "Motivations to promote the welfare of others, close teams, and the global ecosystem.",
    color: "#10b981",
    bgLight: "rgba(16, 185, 129, 0.05)",
    borderHover: "hover:border-emerald-500/30",
    borderActive: "border-emerald-500/40",
    shadow: "rgba(16, 185, 129, 0.15)",
    keys: ["Benevolence", "Universalism"]
  }
];

// Motion constants (plugin registration lives in client components)

export const MOTION_SPEC = "LEGACY_REMOVED";

// Elite Motion Constants (Cubic-Bezier)
export const EASE_STANDARD = "cubic-bezier(0.2, 0.0, 0, 1.0)";
export const EASE_ENTRANCE = "cubic-bezier(0.05, 0.7, 0.1, 1.0)";
export const EASE_EXIT = "cubic-bezier(0.3, 0.0, 0.8, 0.15)";
export const DUR_MICRO = 0.15;
export const DUR_STRUCTURAL = 0.4;
export const STAGGER_DEFAULT = 0.05;

// Luxe Blur Transition Settings
export const BLUR_INIT = "blur(20px)";
export const BLUR_FINAL = "blur(0px)";

export const LoadingState = () => (
  <main className="min-h-screen bg-[#030303] text-zinc-100 flex flex-col items-center justify-center font-mono p-12 overflow-hidden relative">
    {/* Dark Tech Grid Background */}
    <div className="fixed inset-0 pointer-events-none opacity-[0.02]" 
         style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 0.5px, transparent 0.5px), linear-gradient(90deg, rgba(255,255,255,1) 0.5px, transparent 0.5px)", backgroundSize: "30px 30px" }} />
    
    <div className="relative flex flex-col items-center">
      {/* Physics-Based Concentric Tech Orbit */}
      <div className="relative w-48 h-48 mb-16 flex items-center justify-center">
        {/* Outer Ring with springy rotation */}
        <div className="absolute inset-0 border border-purple-500/10 border-dashed rounded-full animate-[spin_8s_infinite_linear]" />
        
        {/* Middle Ring with elastic pulse */}
        <div className="absolute w-36 h-36 border border-purple-500/20 rounded-full animate-[elasticPulse_3s_infinite_cubic-bezier(0.25,1.5,0.5,1)]" />
        
        {/* Inner Tech Target with spring scale */}
        <div className="absolute w-24 h-24 border border-t-2 border-r-2 border-purple-500 rounded-full animate-[elasticSpin_4s_infinite_cubic-bezier(0.68,-0.55,0.27,1.55)]" />
        
        {/* Center pulsing core */}
        <div className="w-4 h-4 bg-purple-500 rounded-full shadow-[0_0_20px_rgba(109,40,217,0.8)] animate-[corePulse_1.5s_infinite_ease-in-out]" />
      </div>

      <div className="text-center space-y-6 relative z-10">
        <p className="text-[10px] tracking-[0.8em] font-black uppercase text-purple-400 animate-pulse">CALIBRATING_NEURAL_MAP</p>
        <div className="flex flex-col gap-2">
          <p className="text-[8px] tracking-[0.3em] font-mono text-zinc-600 uppercase">SYS_REF: PS-8821 // COMPILER: OK</p>
          <p className="text-[8px] tracking-[0.3em] font-mono text-zinc-600 uppercase">PHYSICS_ENGINE: ACTIVE // STATE: INITIALIZING</p>
        </div>
      </div>
    </div>
    
    <style jsx>{`
      @keyframes elasticPulse {
        0%, 100% { transform: scale(0.9); opacity: 0.3; }
        50% { transform: scale(1.12); opacity: 0.8; }
      }
      @keyframes elasticSpin {
        0% { transform: rotate(0deg) scale(0.9); }
        50% { transform: rotate(180deg) scale(1.1); }
        100% { transform: rotate(360deg) scale(0.9); }
      }
      @keyframes corePulse {
        0%, 100% { transform: scale(0.8); opacity: 0.5; }
        50% { transform: scale(1.25); opacity: 1; box-shadow: 0 0 30px rgba(109,40,217,1); }
      }
    `}</style>
  </main>
);

// Elite Motion Constants (Luxurious & Slow)
export const EASE_LUXE = "cubic-bezier(0.16, 1, 0.3, 1)";
export const DUR_LUXE = 2.4; 
export const STAGGER_LUXE = 0.4;
export const PROTOCOL_VERSION = "V1.2 // REPORT_GENERATIVE_STATE";
export const SYSTEM_AUTH = "SYSTEM_IDENT_HIGH_PRECISION // DATA_ENCRYPTION_ACTIVE // Ψ";

// Stockholm Minimalism Palette (Laboratory Light)
export const COLORS = {
  bg: "#FDFDFD",
  text: "#0A0A0A",
  accent: "#6D28D9",
  hairline: "rgba(0,0,0,0.05)",
  dimText: "rgba(0,0,0,0.3)",
};

// Asset Mapping for the 7 Dimensions
export const DIMENSION_ASSETS: Record<string, { folder: string; icons: Record<string, string> }> = {
  bfi: {
    folder: "Big 5 SVG",
    icons: {
      Openness: "Openness.svg",
      Conscientiousness: "Conscientiousness.svg",
      Extraversion: "Extraversion.svg",
      Agreeableness: "Agreeableness.svg",
      Neuroticism: "Neuroticism.svg",
    }
  },
  attachment: {
    folder: "Attachment style SVG",
    icons: {
      "Anxious-Preoccupied": "Anxious-Preoccupied.svg",
      "Dismissive-Avoidant": "Dismissive-Avoidant.svg",
      "Fearful-Avoidant": "Fearful-Avoidant.svg",
      "Secure": "Secure.svg",
    }
  },
  darkTriad: {
    folder: "THE Dark triad SVG",
    icons: {
      Machiavellianism: "Machiavellianism.svg",
      Narcissism: "Narcissism.svg",
      Psychopathy: "Psychopathy.svg",
    }
  },
  cognitive: {
    folder: "Cognitive Functions SVG",
    icons: {
      "Adaptive Observation": "Adaptive Observation.svg",
      "Empathic Integration": "Empathic Integration.svg",
      "External Engagement": "External Engagement.svg",
      "Internal Reflector": "Internal Reflector.svg",
    }
  },
  schwartz: {
    folder: "",
    icons: {
      Hedonism: "Hedonism",
      Power: "Power",
      Achievement: "Achievement",
      Security: "Security",
      Universalism: "Universalism",
    }
  },
  resilience: {
    folder: "resilience",
    icons: {
      Durability: "Durability.svg",
      Agility: "Agility.svg",
      Focus: "Focus.svg",
    }
  }
};

// Coded Minimalist SVGs for Schwartz Dimensions and fallbacks (System 1 visual markers)
export const SelfTranscendenceIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-emerald-500 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <circle cx="5" cy="5" r="2" />
    <circle cx="19" cy="5" r="2" />
    <circle cx="5" cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <line x1="7" y1="7" x2="10" y2="10" />
    <line x1="17" y1="7" x2="14" y2="10" />
    <line x1="7" y1="17" x2="10" y2="14" />
    <line x1="17" y1="17" x2="14" y2="14" />
  </svg>
);

export const SelfEnhancementIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-rose-500 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18M5 17l7-7 4 4 5-5" />
    <circle cx="12" cy="10" r="1" />
    <circle cx="16" cy="14" r="1" />
    <circle cx="21" cy="9" r="1" />
    <line x1="12" y1="6" x2="12" y2="2" />
    <polyline points="10 4 12 2 14 4" />
  </svg>
);

export const ConservationIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-cyan-500 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <circle cx="12" cy="11" r="3" />
    <line x1="12" y1="14" x2="12" y2="17" />
  </svg>
);

export const OpennessToChangeIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-purple-500 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" strokeDasharray="3 3" />
    <path d="M12 2a10 10 0 0 1 10 10" strokeWidth="1.5" />
    <path d="M12 12m-6 0a6 6 0 1 0 12 0" />
    <line x1="12" y1="12" x2="18" y2="6" strokeWidth="1.5" />
  </svg>
);

export const LinguisticBiomarkersIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-purple-400 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10v4M6 6v12M9 3v18M12 8v8M15 5v14M18 7v10M21 11v2" strokeWidth="1.5" />
  </svg>
);

export const ResilienceIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-purple-400 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5Z" />
    <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
  </svg>
);

export const GeneralCalibrationIcon = (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-purple-400 stroke-current fill-none stroke-[1.5]" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="1" x2="12" y2="23" strokeDasharray="2 2" />
    <line x1="1" y1="12" x2="23" y2="12" strokeDasharray="2 2" />
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.1" />
    <path d="M10 12h4M12 10v4" />
  </svg>
);

export const GEN_ASSETS: Record<string, React.ReactNode> = {
  drivers: GeneralCalibrationIcon,
  language: LinguisticBiomarkersIcon,
  resilience: ResilienceIcon,
};
