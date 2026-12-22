import React from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: string;
  children: React.ReactNode;
}

/**
 * Clean flat surface card with hairline border.
 * Keeps the SpotlightCard export name so callers stay minimal while eliminating radial glow slop.
 */
export function SpotlightCard({
  glowColor: _glowColor,
  className,
  children,
  ...props
}: SpotlightCardProps) {
  void _glowColor;
  return (
    <div
      className={cn(
        "surface-card rounded-xl",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
