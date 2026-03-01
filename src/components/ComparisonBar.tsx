"use client";

import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  comparisonSlotRemoved,
  comparisonSlotsCleared,
  selectComparisonSlots,
} from "@/store/slices/comparison-slice";
import { GitCompareArrows, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ComparisonModal } from "./ComparisonModal";

export function ComparisonBar() {
  const [open, setOpen] = useState(false);

  const dispatch = useAppDispatch();
  const slots = useAppSelector(selectComparisonSlots);

  const comparisonCount = slots.length;

  if (comparisonCount === 0) return null;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border shadow-lg">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <GitCompareArrows className="h-5 w-5 text-accent" />
              <span className="text-sm font-medium text-foreground hidden sm:inline">
                Compare ({comparisonCount}/3)
              </span>
            </div>

            <div className="flex items-center gap-2 flex-1 min-w-0">
              {slots.map((slot) => (
                <div key={slot.product.id} className="relative group shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-secondary border border-border overflow-hidden">
                    <Image
                      src={slot.product.image || "/placeholder.svg"}
                      alt={slot.product.title}
                      width={48}
                      height={48}
                      className="object-cover p-1 w-full h-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(comparisonSlotRemoved(slot.product.id))
                    }
                    className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Remove ${slot.product.title} from comparison`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {Array.from({ length: 3 - comparisonCount }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="h-12 w-12 rounded-lg border border-dashed border-border shrink-0"
                />
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent"
                onClick={() => dispatch(comparisonSlotsCleared())}
              >
                Clear
              </Button>
              <Button
                size="sm"
                onClick={() => setOpen(true)}
                disabled={comparisonCount < 2}
                className="gap-1"
              >
                Compare
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ComparisonModal open={open} onOpenChange={setOpen} />
    </>
  );
}
