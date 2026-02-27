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
import { logout, selectAuthUser } from "@/store/slices/auth-slice";
import {
  selectCartTotalItems,
  selectCartTotalPrice,
} from "@/store/slices/cart-slice";
import {
  selectCheckoutOrders,
  selectOrdersCount,
} from "@/store/slices/checkout-slice";
import { selectRecentProducts } from "@/store/slices/recently-viewed-slice";
import { selectWishlistItems } from "@/store/slices/wishlist-slice";
import {
  ChevronRight,
  Clock,
  Heart,
  LogOut,
  Package,
  ShoppingCart,
  User,
} from "lucide-react";

interface UserProfileProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenRecentlyViewed: () => void;
}

export function UserProfile({
  open,
  onOpenChange,
  onOpenCart,
  onOpenWishlist,
  onOpenRecentlyViewed,
}: UserProfileProps) {
  const user = useAppSelector(selectAuthUser);
  const dispatch = useAppDispatch();
  const totalItems = useAppSelector(selectCartTotalItems);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const wishlistItems = useAppSelector(selectWishlistItems);
  const recentProducts = useAppSelector(selectRecentProducts);
  const orders = useAppSelector(selectCheckoutOrders);
  const ordersCount = useAppSelector(selectOrdersCount);

  if (!user) return null;

  const interactiveStats = [
    {
      icon: ShoppingCart,
      label: "Cart",
      value: totalItems,
      detail: totalItems > 0 ? `$${totalPrice.toFixed(2)} total` : "Empty",
      onClick: onOpenCart,
    },
    {
      icon: Heart,
      label: "Wishlist",
      value: wishlistItems.length,
      detail: `${wishlistItems.length} saved`,
      onClick: onOpenWishlist,
    },
    {
      icon: Clock,
      label: "Viewed",
      value: recentProducts.length,
      detail: "recently",
      onClick: onOpenRecentlyViewed,
    },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-sm flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile
          </SheetTitle>
          <SheetDescription>Your account overview</SheetDescription>
        </SheetHeader>

        <div className="flex-1 py-6 space-y-6">
          {/* Avatar + Info */}
          <div className="bg-secondary rounded-xl p-4 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-3">
              <span className="text-2xl font-bold text-accent">
                {user.name.firstname[0]}
                {user.name.lastname[0]}
              </span>
            </div>
            <h3 className="font-semibold text-foreground">
              {user.name.firstname} {user.name.lastname}
            </h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground mt-1">
              @{user.username}
            </p>
          </div>

          {/* Clickable stat cards: Cart, Wishlist, Viewed */}
          <div className="space-y-2">
            {interactiveStats.map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={stat.onClick}
                className="w-full flex items-center gap-3 bg-card border border-border rounded-lg p-3 hover:bg-secondary transition-colors text-left group"
              >
                <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-secondary group-hover:bg-card transition-colors shrink-0">
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {stat.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.detail}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-lg font-bold text-foreground">
                    {stat.value}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
              </button>
            ))}
          </div>

          {/* Orders (static, no sidebar to open) */}
          <div className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-secondary shrink-0">
                <Package className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Orders</p>
                <p className="text-xs text-muted-foreground">
                  {ordersCount > 0 ? `${ordersCount} placed` : "No orders yet"}
                </p>
              </div>
              <span className="text-lg font-bold text-foreground">
                {ordersCount}
              </span>
            </div>

            {orders.length > 0 && (
              <div className="space-y-1.5 mt-3 pt-3 border-t border-border">
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between px-2 py-1.5 rounded-md bg-secondary"
                  >
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        {order.id}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items.length} item
                        {order.items.length > 1 ? "s" : ""}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-accent">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <Button
            variant="outline"
            className="w-full gap-2 bg-transparent"
            onClick={() => {
              dispatch(logout());
              onOpenChange(false);
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
