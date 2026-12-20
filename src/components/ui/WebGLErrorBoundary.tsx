"use client";

import React from "react";

interface WebGLErrorBoundaryProps {
  name: string;
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates decorative WebGL/Canvas effects so shader compilation failures,
 * missing contexts, or third-party renderer exceptions can NEVER crash the
 * customer journey or bubble to the global `src/app/error.tsx` boundary.
 */
export class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn(
      `[WebGLErrorBoundary:${this.props.name}] Degraded to static fallback: ${error.message}`
    );
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="relative w-full h-full"
          data-webgl-state="fallback"
          data-webgl-fallback-reason="error-boundary"
          data-webgl-component={this.props.name}
          aria-hidden="true"
        >
          {this.props.fallback}
        </div>
      );
    }
    return this.props.children;
  }
}

export default WebGLErrorBoundary;
