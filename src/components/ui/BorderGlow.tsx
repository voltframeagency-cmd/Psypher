"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BorderGlowProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  theme?: "light" | "dark";
  borderWidth?: string;
  className?: string;
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  theme = "dark",
  borderWidth = "1.5px",
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        "glow-border-container group relative rounded-[2rem]",
        className
      )}
      {...props}
    >
      {/* Background ambient glow blur */}
      <div 
        className={cn(
          "glow-border-blur",
          theme === "light" && "light-glow-blur"
        )}
      />
      {/* Outer border glow outline */}
      <div 
        className={cn(
          "glow-border-element",
          theme === "light" && "light-glow"
        )}
        style={{
          padding: borderWidth,
        }}
      />
      {/* Background card with glassmorphism or plain bg */}
      <div className="relative z-10 rounded-[inherit] overflow-hidden w-full h-full">
        {children}
      </div>
    </div>
  );
};
