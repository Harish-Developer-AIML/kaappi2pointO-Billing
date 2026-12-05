"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CategoryChip {
  /** undefined = "All". */
  id: string | undefined;
  label: string;
  count?: number;
  /** Small marker after the name (e.g. hidden from the website). */
  extra?: ReactNode;
}

// The category picker used on phones and tablets (POS, Menu): rounded chips,
// the count in a small pill, the active one filled. `layout="scroll"` is one
// swipeable row (POS: the items stay in view); `layout="wrap"` shows every
// category at once on several lines (Menu). `trailing` goes after the last
// chip (e.g. "+ Other item", "+ Category").
export function CategoryChips({
  items,
  value,
  onChange,
  trailing,
  layout = "scroll",
  className,
}: {
  items: CategoryChip[];
  value: string | undefined;
  onChange: (id: string | undefined) => void;
  trailing?: ReactNode;
  layout?: "scroll" | "wrap";
  className?: string;
}) {
  const activeRef = useRef<HTMLButtonElement>(null);

  // Keep the chosen chip in view when the row scrolls sideways.
  useEffect(() => {
    if (layout === "scroll") activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value, layout]);

  return (
    <nav
      aria-label="Category"
      className={cn(
        "flex gap-2",
        layout === "scroll"
          ? "-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "flex-wrap",
        className,
      )}
    >
      {items.map((c) => {
        const active = c.id === value;
        return (
          <button
            key={c.id ?? "all"}
            ref={active ? activeRef : undefined}
            type="button"
            aria-current={active ? "true" : undefined}
            onClick={() => onChange(c.id)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border pl-4 text-sm transition-colors",
              c.count !== undefined ? "pr-1.5" : "pr-4",
              active
                ? "border-primary bg-primary font-semibold text-primary-foreground shadow-sm"
                : "border-border bg-card font-medium text-foreground hover:bg-secondary active:bg-secondary",
            )}
          >
            <span className="max-w-[11rem] truncate">{c.label}</span>
            {c.extra}
            {c.count !== undefined && (
              <span
                className={cn(
                  "flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums",
                  active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-muted-foreground",
                )}
              >
                {c.count}
              </span>
            )}
          </button>
        );
      })}
      {trailing}
    </nav>
  );
}

/** Dashed chip for an action after the categories ("+ Other item", "+ Category"). */
export const actionChipClass =
  "flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-dashed border-primary/50 bg-card px-4 text-sm font-semibold text-primary hover:bg-secondary active:bg-secondary";
