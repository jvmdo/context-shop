"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cartItemAdded, selectIsInCart } from "@/store/slices/cart-slice";
import {
  comparisonSlotToggled,
  selectCanAddToComparison,
  selectIsInComparison,
} from "@/store/slices/comparison-slice";
import {
  selectIsInWishlist,
  wishlistItemToggled,
} from "@/store/slices/wishlist-slice";
import type { Product } from "@/types";
import { Eye, GitCompareArrows, Heart, ShoppingCart, Star } from "lucide-react";

interface QuickViewProps {
  product: Product;
  onOpenDetail: () => void;
}

export function QuickView({ product, onOpenDetail }: QuickViewProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card"
        >
          <Eye className="h-4 w-4" />
          <span className="sr-only">Quick view {product.title}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" side="left" align="start">
        <div className="space-y-3">
          <div>
            <h4 className="font-medium text-sm line-clamp-2 text-foreground">
              {product.title}
            </h4>
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-muted-foreground">
                {product.rating.rate}
              </span>
              <span className="text-xs text-muted-foreground">
                ({product.rating.count})
              </span>
            </div>
            <p className="text-lg font-bold text-accent mt-1">
              ${product.price.toFixed(2)}
            </p>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
            {product.description}
          </p>

          <div className="space-y-2">
            <AddToCartButton product={product} />
            <div className="grid grid-cols-2 gap-2">
              <ToggleWishlistItemButton product={product} />
              <ToggleComparisonSlotButton product={product} />
            </div>

            <Button
              size="sm"
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={onOpenDetail}
            >
              <Eye className="h-3.5 w-3.5 mr-1" />
              Full Details
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ToggleWishlistItemButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInWishlist = useAppSelector((state) =>
    selectIsInWishlist(state, product.id),
  );

  return (
    <Button
      size="sm"
      variant="outline"
      className={`gap-1 bg-transparent ${isInWishlist ? "text-accent border-accent" : ""}`}
      onClick={() => dispatch(wishlistItemToggled(product))}
    >
      <Heart className={`h-3 w-3 ${isInWishlist ? "fill-current" : ""}`} />
      <span className="text-xs">{isInWishlist ? "Saved" : "Save"}</span>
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
      size="sm"
      variant="outline"
      className={`gap-1 bg-transparent ${inComparison ? "text-accent border-accent" : ""}`}
      onClick={() => dispatch(comparisonSlotToggled(product))}
      disabled={!canAddToComparison && !inComparison}
    >
      <GitCompareArrows className="h-3 w-3" />
      <span className="text-xs">{inComparison ? "Added" : "Cmp"}</span>
    </Button>
  );
}

function AddToCartButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));

  return (
    <Button
      size="sm"
      className="w-full gap-1"
      variant={isInCart ? "secondary" : "default"}
      onClick={() => dispatch(cartItemAdded(product))}
    >
      <ShoppingCart className="h-3.5 w-3.5" />
      {isInCart ? "Add More" : "Add to Cart"}
    </Button>
  );
}
