import { cn } from "@/lib/utils";

/**
 * Flat single-color fountain nib mark on an ink hairline square.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6 text-[#efe9de]", className)}
      aria-hidden="true"
    >
      <path
        d="M12 2.75L5.75 13.25L8.25 19.25H15.75L18.25 13.25L12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.75V11.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12.5" r="1.25" fill="currentColor" />
      <path
        d="M8 21.25H16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
