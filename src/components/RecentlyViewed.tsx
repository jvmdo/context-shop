"use client";

import { useAppSelector } from "@/store/hooks";
import { selectRecentProducts } from "@/store/slices/recently-viewed-slice";
import type { Product } from "@/types";
import { Clock } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ProductDetailModal } from "./ProductDetailModal";

const MAX_VISIBLE = 4;

export function RecentlyViewed() {
  const recentProducts = useAppSelector(selectRecentProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  if (recentProducts.length === 0) return null;

  const visible = recentProducts.slice(0, MAX_VISIBLE);

  return (
    <>
      <div className="bg-card rounded-xl border border-border p-4 mt-6">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">
            Recently Viewed
          </h3>
        </div>

        <ul className="space-y-2">
          {visible.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                className="w-full flex items-center gap-3 rounded-lg p-2 -mx-1 hover:bg-secondary transition-colors text-left"
              >
                <div className="relative h-10 w-10 rounded-md overflow-hidden bg-secondary shrink-0">
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.title}
                    fill
                    className="object-cover p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground line-clamp-1">
                    {product.title}
                  </p>
                  <p className="text-xs font-semibold text-accent">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>

        {recentProducts.length > MAX_VISIBLE && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            +{recentProducts.length - MAX_VISIBLE} more
          </p>
        )}
      </div>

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
