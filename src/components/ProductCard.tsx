"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cartItemAdded, selectIsInCart } from "@/store/slices/cart-slice";
import {
  comparisonSlotToggled,
  selectCanAddToComparison,
  selectIsInComparison,
} from "@/store/slices/comparison-slice";
import {
  reviewsForProductFetched,
  selectProductAverageRating,
  selectProductReviewsCount,
} from "@/store/slices/reviews-slice";
import {
  selectIsInWishlist,
  wishlistItemToggled,
} from "@/store/slices/wishlist-slice";
import type { Product } from "@/types";
import { GitCompareArrows, Heart, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ProductDetailModal } from "./ProductDetailModal";
import { QuickView } from "./QuickView";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const dispatch = useAppDispatch();
  const rating = useAppSelector((state) =>
    selectProductAverageRating(state, product.id),
  );
  const count = useAppSelector((state) =>
    selectProductReviewsCount(state, product.id),
  );

  useEffect(() => {
    dispatch(reviewsForProductFetched(product.id));
  }, []);

  return (
    <>
      <Card className="group overflow-hidden border-border hover:border-foreground/20 transition-colors">
        <div className="relative aspect-square bg-secondary">
          <button
            type="button"
            className="w-full h-full cursor-pointer relative"
            onClick={() => setIsDetailOpen(true)}
            aria-label={`View details for ${product.title}`}
          >
            <Image
              src={product.image || "/placeholder.svg"}
              alt={product.title}
              fill={true}
              loading="eager"
              className="object-cover p-4 group-hover:scale-105 transition-transform duration-300"
            />
          </button>

          <div className="absolute top-2 right-2 flex flex-col gap-1">
            <ToggleWishlistItemButton product={product} />
            <ToggleComparisonSlotButton product={product} />
            <QuickView
              product={product}
              onOpenDetail={() => setIsDetailOpen(true)}
            />
          </div>

          <Badge
            variant="secondary"
            className="absolute top-2 left-2 capitalize text-xs"
          >
            {product.category}
          </Badge>
        </div>

        <CardContent className="p-4">
          <h3 className="font-medium text-sm line-clamp-2 min-h-10 text-foreground">
            {product.title}
          </h3>

          <div className="flex items-center gap-1 mt-2">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm text-muted-foreground">
              {Number(rating.toFixed(2))}
            </span>
            <span className="text-xs text-muted-foreground">({count})</span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-accent">
              ${product.price.toFixed(2)}
            </span>
            <AddToCartButton product={product} />
          </div>
        </CardContent>
      </Card>

      <ProductDetailModal
        product={product}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />
    </>
  );
}

function AddToCartButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));

  return (
    <Button
      size="sm"
      variant={isInCart ? "secondary" : "default"}
      onClick={() => dispatch(cartItemAdded(product))}
      className="gap-1"
    >
      <ShoppingCart className="h-3.5 w-3.5" />
      {isInCart ? "Add More" : "Add"}
    </Button>
  );
}

function ToggleWishlistItemButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInWishlist = useAppSelector((state) =>
    selectIsInWishlist(state, product.id),
  );

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card ${
        isInWishlist ? "text-accent" : "text-muted-foreground"
      }`}
      onClick={() => dispatch(wishlistItemToggled(product))}
    >
      <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
    </Button>
  );
}

function ToggleComparisonSlotButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const inComparison = useAppSelector((state) =>
    selectIsInComparison(state, product.id),
  );
  const canAddToComparison = useAppSelector(selectCanAddToComparison);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card ${
        inComparison ? "text-accent" : "text-muted-foreground"
      }`}
      onClick={() => dispatch(comparisonSlotToggled(product))}
      disabled={!canAddToComparison && !inComparison}
    >
      <GitCompareArrows className="h-4 w-4" />
    </Button>
  );
}
