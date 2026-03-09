"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cartItemAdded, selectIsInCart } from "@/store/slices/cart-slice";
import {
  comparisonSlotRemoved,
  comparisonSlotsCleared,
  selectComparisonSlots,
} from "@/store/slices/comparison-slice";
import {
  selectIsInWishlist,
  wishlistItemToggled,
} from "@/store/slices/wishlist-slice";
import { Product } from "@/types";
import { Heart, ShoppingCart, Star, X } from "lucide-react";
import Image from "next/image";

interface ComparisonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ComparisonModal({ open, onOpenChange }: ComparisonModalProps) {
  const dispatch = useAppDispatch();
  const slots = useAppSelector(selectComparisonSlots);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Product Comparison</DialogTitle>
          <DialogDescription>
            Comparing {slots.length} products side by side
          </DialogDescription>
        </DialogHeader>

        {slots.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center">
            No products to compare
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left text-sm font-medium text-muted-foreground p-3 w-28">
                    &nbsp;
                  </th>
                  {slots.map((slot) => (
                    <th
                      key={slot.product.id}
                      className="p-3 text-center min-w-45"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative">
                          <div className="relative h-24 w-24 bg-secondary rounded-xl overflow-hidden">
                            <Image
                              src={slot.product.image || "/placeholder.svg"}
                              alt={slot.product.title}
                              fill
                              className="object-cover p-2"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(comparisonSlotRemoved(slot.product.id))
                            }
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                            aria-label={`Remove ${slot.product.title}`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-xs font-medium text-foreground line-clamp-2 text-balance">
                          {slot.product.title}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border">
                  <td className="p-3 text-sm font-medium text-muted-foreground">
                    Price
                  </td>
                  {slots.map((slot) => (
                    <td key={slot.product.id} className="p-3 text-center">
                      <span className="text-lg font-bold text-accent">
                        ${slot.product.price.toFixed(2)}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr className="border-t border-border">
                  <td className="p-3 text-sm font-medium text-muted-foreground">
                    Rating
                  </td>
                  {slots.map((slot) => (
                    <td key={slot.product.id} className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-foreground">
                          {slot.product.rating.rate}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({slot.product.rating.count})
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr className="border-t border-border">
                  <td className="p-3 text-sm font-medium text-muted-foreground">
                    Category
                  </td>
                  {slots.map((slot) => (
                    <td
                      key={slot.product.id}
                      className="p-3 text-center capitalize text-foreground"
                    >
                      {slot.product.category}
                    </td>
                  ))}
                </tr>

                <tr className="border-t border-border">
                  <td className="p-3 text-sm font-medium text-muted-foreground align-top">
                    Description
                  </td>
                  {slots.map((slot) => (
                    <td key={slot.product.id} className="p-3 text-center">
                      <p className="text-xs text-muted-foreground line-clamp-4">
                        {slot.product.description}
                      </p>
                    </td>
                  ))}
                </tr>

                <tr className="border-t border-border">
                  <td className="p-3 text-sm font-medium text-muted-foreground">
                    Actions
                  </td>
                  {slots.map(({ product }) => (
                    <ProductSlot key={product.id} product={product} />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={() => dispatch(comparisonSlotsCleared())}
            className="bg-transparent"
          >
            Clear All
          </Button>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProductSlot({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));
  const isInWishlist = useAppSelector((state) =>
    selectIsInWishlist(state, product.id),
  );

  return (
    <td key={product.id} className="p-3">
      <div className="flex flex-col items-center gap-2">
        <Button
          size="sm"
          variant={isInCart ? "secondary" : "default"}
          className="w-full gap-1"
          onClick={() => dispatch(cartItemAdded(product))}
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {isInCart ? "In Cart" : "Add"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className={`w-full gap-1 bg-transparent ${isInWishlist ? "text-accent border-accent" : ""}`}
          onClick={() => dispatch(wishlistItemToggled(product))}
        >
          <Heart
            className={`h-3.5 w-3.5 ${isInWishlist ? "fill-current" : ""}`}
          />
          {isInWishlist ? "Saved" : "Wishlist"}
        </Button>
      </div>
    </td>
  );
}
