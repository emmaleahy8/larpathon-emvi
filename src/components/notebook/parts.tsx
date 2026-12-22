"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import type { EvidenceRef } from "@/lib/types";

export const sameRef = (a: EvidenceRef, b: EvidenceRef) => a.kind === b.kind && a.id === b.id;

/** Square, handwritten-size buttons for inside the notebook. */
export const NOTE_BUTTON = "h-6 rounded-none border-2 text-base leading-none";

/** A small button that reads well on the paper background. `on` marks it as chosen. */
export function PaperButton({ on, className, ...props }: ComponentProps<"button"> & { on?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        "inline-flex items-center gap-1 rounded border border-ink/40 px-2 py-0.5 text-xs",
        "hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
        on && "border-ink bg-mustard font-medium hover:bg-mustard",
        className,
      )}
      {...props}
    />
  );
}
