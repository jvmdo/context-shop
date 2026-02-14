"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCart } from "@/contexts/CartContext";
import { useComparison } from "@/contexts/ComparisonContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Heart, ShoppingCart, Star, X } from "lucide-react";
import Image from "next/image";

interface ComparisonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ComparisonModal({ open, onOpenChange }: ComparisonModalProps) {
  const { slots, removeFromComparison, clearComparison } = useComparison();
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const handleClose = () => onOpenChange(false);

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
                              removeFromComparison(slot.product.id)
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
                  {slots.map((slot) => {
                    const inCart = isInCart(slot.product.id);
                    const inWishlist = isInWishlist(slot.product.id);
                    return (
                      <td key={slot.product.id} className="p-3">
                        <div className="flex flex-col items-center gap-2">
                          <Button
                            size="sm"
                            variant={inCart ? "secondary" : "default"}
                            className="w-full gap-1"
                            onClick={() => addToCart(slot.product)}
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {inCart ? "In Cart" : "Add"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className={`w-full gap-1 bg-transparent ${inWishlist ? "text-accent border-accent" : ""}`}
                            onClick={() => toggleWishlist(slot.product)}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${inWishlist ? "fill-current" : ""}`}
                            />
                            {inWishlist ? "Saved" : "Wishlist"}
                          </Button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={() => clearComparison()}
            className="bg-transparent"
          >
            Clear All
          </Button>
          <Button onClick={handleClose}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
