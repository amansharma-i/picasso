"use client";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="picassoMarkGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="52%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="10"
        fill="rgba(245, 166, 35, 0.09)"
        stroke="url(#picassoMarkGrad)"
        strokeWidth="1.25"
      />
      <path
        d="M18 7.5C18 13.8 14.2 17.5 8 18C14.2 18.5 18 22.2 18 28.5C18 22.2 21.8 18.5 28 18C21.8 17.5 18 13.8 18 7.5Z"
        fill="url(#picassoMarkGrad)"
      />
      <circle cx="25.5" cy="10.5" r="1.5" fill="#FDE68A" />
    </svg>
  );
}
