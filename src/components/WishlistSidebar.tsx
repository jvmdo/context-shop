"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";

interface WishlistSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WishlistSidebar({ open, onOpenChange }: WishlistSidebarProps) {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();

  const handleMoveToCart = (product: (typeof items)[0]) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Wishlist
          </SheetTitle>
          <SheetDescription>
            {items.length === 0
              ? "Your wishlist is empty"
              : `${items.length} item${items.length > 1 ? "s" : ""} saved`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <div className="rounded-full bg-secondary p-6 mb-4">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No items in wishlist</p>
            <p className="text-sm text-muted-foreground mt-1">
              Save items you love for later
            </p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4 -mx-6 px-6">
              <div className="space-y-4">
                {items.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-4 pb-4 border-b border-border"
                  >
                    <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-secondary shrink-0">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.title}
                        fill
                        className="object-cover p-2"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-2 text-foreground">
                        {product.title}
                      </h4>
                      <p className="text-accent font-semibold mt-1">
                        ${product.price.toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {isInCart(product.id) ? (
                          <span className="text-xs text-success">In cart</span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs bg-transparent"
                            onClick={() => handleMoveToCart(product)}
                          >
                            <ShoppingCart className="h-3 w-3 mr-1" />
                            Add to Cart
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 ml-auto text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromWishlist(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={clearWishlist}
              >
                Clear Wishlist
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
