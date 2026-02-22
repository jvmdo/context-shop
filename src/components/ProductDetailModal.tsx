"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRecentlyViewed } from "@/contexts/RecentlyViewedContext";
import { useReviews } from "@/contexts/ReviewsContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuthUser } from "@/store/slices/auth-slice";
import { addToCart, selectIsInCart } from "@/store/slices/cart-slice";
import {
  selectCanAddToComparison,
  selectIsInComparison,
  toggleComparisonSlot,
} from "@/store/slices/comparison-slice";
import {
  selectIsInWishlist,
  wishlistItemToggled,
} from "@/store/slices/wishlist-slice";
import type { Product } from "@/types";
import {
  GitCompareArrows,
  Heart,
  Send,
  ShoppingCart,
  Star,
  ThumbsUp,
} from "lucide-react";
import Image from "next/image";
import React, { useEffect, useState } from "react";

interface ProductDetailModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductDetailModal({
  product,
  open,
  onOpenChange,
}: ProductDetailModalProps) {
  const { trackView } = useRecentlyViewed();
  const {
    getReviewsForProduct,
    getAverageRating,
    getReviewCount,
    addReview,
    markHelpful,
    hasUserReviewed,
  } = useReviews();
  const user = useAppSelector(selectAuthUser);

  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    if (open && product) {
      trackView(product.id);
    }
  }, [open, product, trackView]);

  if (!product) return null;

  const reviews = getReviewsForProduct(product.id);
  const avgRating = getAverageRating(product.id);
  const reviewCount = getReviewCount(product.id);
  const userReviewed = hasUserReviewed(product.id);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    addReview(product.id, reviewRating, reviewTitle, reviewBody);
    setReviewTitle("");
    setReviewBody("");
    setReviewRating(5);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-balance">{product.title}</DialogTitle>
          <DialogDescription className="capitalize">
            {product.category}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
          <div className="relative aspect-square bg-secondary rounded-xl overflow-hidden">
            <Image
              src={product.image || "/placeholder.svg"}
              alt={product.title}
              fill
              className="object-cover p-6"
            />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(avgRating || product.rating.rate)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {(avgRating || product.rating.rate).toFixed(1)} (
                {reviewCount || product.rating.count} reviews)
              </span>
            </div>

            <p className="text-3xl font-bold text-accent">
              ${product.price.toFixed(2)}
            </p>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {product.description}
            </p>

            <Badge variant="secondary" className="w-fit capitalize">
              {product.category}
            </Badge>

            <div className="flex flex-col gap-2 mt-auto">
              <AddToCartButton product={product} />

              <div className="grid grid-cols-2 gap-2">
                <ToggleWishlistItemButton product={product} />
                <ToggleComparisonSlotButton product={product} />
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-6 border-t border-border pt-6">
          <h3 className="font-semibold text-foreground mb-4">
            Customer Reviews ({reviewCount})
          </h3>

          {/* Write a review */}
          {user && !userReviewed && (
            <form
              onSubmit={handleSubmitReview}
              className="bg-secondary rounded-lg p-4 mb-4 space-y-3"
            >
              <p className="text-sm font-medium text-foreground">
                Write a review
              </p>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReviewRating(i + 1)}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        i < reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reviewTitle" className="text-xs">
                  Title
                </Label>
                <Input
                  id="reviewTitle"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summary of your experience"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reviewBody" className="text-xs">
                  Review
                </Label>
                <textarea
                  id="reviewBody"
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  placeholder="Tell others what you think..."
                  required
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <Button type="submit" size="sm" className="gap-1">
                <Send className="h-3.5 w-3.5" />
                Submit Review
              </Button>
            </form>
          )}

          {!user && (
            <p className="text-sm text-muted-foreground bg-secondary rounded-lg p-3 mb-4">
              Log in to write a review.
            </p>
          )}

          {/* Review list */}
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Be the first!
            </p>
          ) : (
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-border pb-3 last:border-0"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      @{review.username}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {review.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {review.body}
                  </p>
                  <button
                    type="button"
                    className="flex items-center gap-1 mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => markHelpful(review.id)}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    Helpful ({review.helpful})
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddToCartButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));

  return (
    <Button
      className="w-full gap-2"
      variant={isInCart ? "secondary" : "default"}
      onClick={() => dispatch(addToCart(product))}
    >
      <ShoppingCart className="h-4 w-4" />
      {isInCart ? "Add Another" : "Add to Cart"}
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
      variant="outline"
      className={`gap-2 bg-transparent ${isInWishlist ? "text-accent border-accent" : ""}`}
      onClick={() => dispatch(wishlistItemToggled(product))}
    >
      <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
      {isInWishlist ? "Saved" : "Wishlist"}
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
      variant="outline"
      className={`gap-2 bg-transparent ${inComparison ? "text-accent border-accent" : ""}`}
      onClick={() => dispatch(toggleComparisonSlot(product))}
      disabled={!canAddToComparison && !inComparison}
    >
      <GitCompareArrows className="h-4 w-4" />
      {inComparison ? "Comparing" : "Compare"}
    </Button>
  );
}
