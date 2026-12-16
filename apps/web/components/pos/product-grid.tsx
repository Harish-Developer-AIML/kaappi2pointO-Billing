"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { OtherItemDialog } from "@/components/pos/other-item-dialog";
import { Input } from "@/components/ui/input";
import { QueryError } from "@/components/ui/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryChips, actionChipClass } from "@/components/ui/category-chips";
import { useCategories, useMenuItems, type MenuItem } from "@/hooks/use-menu";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ProductGrid({
  branchId,
  onSelect,
  onAddOther,
  railAlways = false,
}: {
  branchId: string | null;
  onSelect: (item: MenuItem) => void;
  /** "Other item" (not on the menu): a chip after the last category. */
  onAddOther?: (name: string, price: number, quantity: number) => void;
  /** Show the category list on the left at every width (POS on a phone or
      tablet held sideways), not only from lg up. */
  railAlways?: boolean;
}) {
  const { data: categories } = useCategories(branchId);
  const [activeCategoryId, setActiveCategoryId] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const { data: items, isLoading, isError, error, refetch, isFetching } = useMenuItems(branchId, activeCategoryId);

  const filtered = items?.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex h-full flex-col gap-4">
      <Input
        placeholder="Search menu…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-11"
      />

      {categories && categories.length > 0 && (
        // Phones and tablets: one swipeable row of large category chips, one
        // tap to switch. (Was a dropdown: two taps and a small list.)
        <CategoryChips
          className={railAlways ? "hidden" : "lg:hidden"}
          value={activeCategoryId}
          onChange={setActiveCategoryId}
          items={[{ id: undefined, label: "All" }, ...categories.map((c) => ({ id: c.id, label: c.name, count: c._count.items }))]}
          trailing={
            onAddOther && (
              <OtherItemDialog
                onAdd={onAddOther}
                trigger={
                  <button type="button" className={actionChipClass}>
                    <Plus className="h-4 w-4" />
                    Other item
                  </button>
                }
              />
            )
          }
        />
      )}

      <div className={cn("flex min-h-0 flex-1 flex-col lg:flex-row lg:gap-5", railAlways && "flex-row gap-3")}>
      {categories && categories.length > 0 && (
        <nav
          aria-label="Category"
          className={cn(
            "shrink-0 flex-col gap-1 overflow-y-auto overscroll-contain border-r border-border pr-3",
            railAlways ? "flex w-[clamp(8rem,16vw,12rem)]" : "hidden w-44 lg:flex xl:w-52",
          )}
        >
          {[{ id: undefined as string | undefined, name: "All", count: undefined as number | undefined }, ...categories.map((c) => ({ id: c.id as string | undefined, name: c.name, count: c._count.items as number | undefined }))].map((c) => {
            const active = c.id === activeCategoryId;
            return (
              <button
                key={c.id ?? "all"}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => setActiveCategoryId(c.id)}
                className={cn(
                  "flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  active
                    ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                    : "font-medium text-foreground hover:bg-secondary",
                )}
              >
                <span className="min-w-0 break-words leading-tight">{c.name}</span>
                {c.count !== undefined && (
                  <span className={cn("shrink-0 text-xs tabular-nums", active ? "opacity-80" : "text-muted-foreground")}>
                    {c.count}
                  </span>
                )}
              </button>
            );
          })}
          {onAddOther && (
            <OtherItemDialog
              onAdd={onAddOther}
              trigger={
                <button
                  type="button"
                  className="mt-1 flex min-h-10 items-center gap-1.5 rounded-lg border border-dashed border-primary/50 px-3 py-2 text-left text-sm font-semibold text-primary hover:bg-secondary"
                >
                  <Plus className="h-4 w-4" />
                  Other item
                </button>
              }
            />
          )}
        </nav>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {isError && !items ? (
        <QueryError error={error} what="the menu" onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
      <div className="-m-1.5 grid flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3 overflow-y-auto overscroll-contain p-1.5 pb-4 lg:gap-4">
        {/* Columns follow the space this grid actually has, not the viewport:
            on the POS page it shares the row with the category rail and the
            cart, so viewport breakpoints (xl:grid-cols-4) squeezed cards
            narrower than a name or a price. Each card is at least 8rem.
            p-1.5 (cancelled by -m-1.5) keeps a card's hover lift and shadow
            inside the scroll box instead of being clipped at its edge. */}
        {isLoading &&
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        {filtered?.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="flex flex-col items-stretch overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] active:translate-y-0 lg:hover:border-primary/50"
          >
            <ItemPicture name={item.name} imageUrl={item.imageUrl} isVeg={item.isVeg} />
            <span className="flex flex-1 flex-col gap-1.5 p-3 lg:justify-between">
            <span className="w-full break-words text-sm font-medium leading-tight text-foreground lg:text-[15px]">{item.name}</span>
            <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2">
              <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground lg:text-base">
                {formatCurrency(item.price)}
              </span>
              {item.halfPrice != null && (
                <span className="hidden text-[11px] tabular-nums text-muted-foreground lg:inline">
                  Half {formatCurrency(item.halfPrice)}
                </span>
              )}
            </span>
            </span>
          </button>
        ))}
        {filtered?.length === 0 && !isLoading && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">
            {search ? <>No items match &quot;{search}&quot;</> : "No items in this category yet"}
          </p>
        )}
      </div>
      )}
      </div>
      </div>
    </div>
  );
}

/** The item's uploaded picture, or its first letter when it has none (or the
    picture fails to load), so every card keeps the same size. The veg /
    non-veg mark sits on its top-left corner. */
function ItemPicture({ name, imageUrl, isVeg }: { name: string; imageUrl: string | null; isVeg: boolean }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = !!imageUrl && failedUrl !== imageUrl;
  return (
    <span className="relative flex h-16 w-full shrink-0 items-center justify-center bg-secondary [@media(min-height:560px)]:h-20">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded asset served from the backend, not a Next-optimizable remote source
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(imageUrl)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden className="text-2xl font-semibold text-muted-foreground/40">
          {name.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <span
        role="img"
        aria-label={isVeg ? "Veg" : "Non-veg"}
        className={cn(
          "absolute top-2 left-2 flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] bg-card",
          isVeg ? "border-success" : "border-destructive",
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", isVeg ? "bg-success" : "bg-destructive")} />
      </span>
    </span>
  );
}
