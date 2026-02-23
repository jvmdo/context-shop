"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  recentProductsHistoryCleared,
  selectRecentProducts,
} from "@/store/slices/recently-viewed-slice";
import type { Product } from "@/types";
import { Clock, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ProductDetailModal } from "./ProductDetailModal";

interface RecentlyViewedSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RecentlyViewedSidebar({
  open,
  onOpenChange,
}: RecentlyViewedSidebarProps) {
  const dispatch = useAppDispatch();
  const recentProducts = useAppSelector(selectRecentProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-sm flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recently Viewed
            </SheetTitle>
            <SheetDescription>
              {recentProducts.length === 0
                ? "No products viewed yet"
                : `${recentProducts.length} product${recentProducts.length > 1 ? "s" : ""} viewed`}
            </SheetDescription>
          </SheetHeader>

          {recentProducts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
              <div className="rounded-full bg-secondary p-6 mb-4">
                <Clock className="h-10 w-10 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                No recently viewed products
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Browse products to build your history
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto py-4 -mx-6 px-6">
                <div className="space-y-2">
                  {recentProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="w-full flex items-center gap-3 rounded-lg p-3 hover:bg-secondary transition-colors text-left"
                    >
                      <div className="relative h-14 w-14 rounded-lg overflow-hidden bg-secondary shrink-0">
                        <Image
                          src={product.image || "/placeholder.svg"}
                          alt={product.title}
                          fill
                          className="object-cover p-1.5"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-1">
                          {product.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-sm font-semibold text-accent">
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {product.rating.rate.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground capitalize mt-0.5">
                          {product.category}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <Button
                  variant="outline"
                  className="w-full gap-2 bg-transparent"
                  onClick={() => dispatch(recentProductsHistoryCleared())}
                >
                  <Trash2 className="h-4 w-4" />
                  Clear History
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ProductDetailModal
        product={selectedProduct}
        open={!!selectedProduct}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      />
    </>
  );
}
