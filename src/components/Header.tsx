"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, selectAuthUser } from "@/store/slices/auth-slice";
import { selectCartTotalItems } from "@/store/slices/cart-slice";
import { selectComparisonCount } from "@/store/slices/comparison-slice";
import {
  filterProductsBySearchQuery,
  selectProductsFilters,
} from "@/store/slices/products-slice";
import { selectWishlistItems } from "@/store/slices/wishlist-slice";
import {
  GitCompareArrows,
  Heart,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { CartSidebar } from "./CartSidebar";
import { LoginModal } from "./LoginModal";
import { RecentlyViewedSidebar } from "./RecentlyViewedSidebar";
import { UserProfile } from "./UserProfile";
import { WishlistSidebar } from "./WishlistSidebar";

export function Header() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const filters = useAppSelector(selectProductsFilters);
  const totalItems = useAppSelector(selectCartTotalItems);
  const wishlistItems = useAppSelector(selectWishlistItems);
  const comparisonCount = useAppSelector(selectComparisonCount);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isRecentlyViewedOpen, setIsRecentlyViewedOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const authStatus = useAppSelector((state) => state.auth.status);

  // Callbacks for UserProfile stat cards.
  // We open the target sidebar without closing the profile -- Sheets stack
  // naturally, so closing the child sidebar reveals the profile underneath.
  const handleProfileOpenCart = () => {
    setIsCartOpen(true);
  };

  const handleProfileOpenWishlist = () => {
    setIsWishlistOpen(true);
  };

  const handleProfileOpenRecentlyViewed = () => {
    setIsRecentlyViewedOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="md:hidden p-2 -ml-2"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                ContextShop
              </h1>
            </div>

            <div className="hidden md:flex flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="pl-9 bg-secondary border-0"
                  value={filters.searchQuery}
                  onChange={(e) =>
                    dispatch(filterProductsBySearchQuery(e.target.value))
                  }
                />
              </div>
            </div>

            <div className="flex items-center gap-1">
              {comparisonCount > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  aria-label="Comparison items"
                  disabled
                >
                  <GitCompareArrows className="h-5 w-5" />
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground">
                    {comparisonCount}
                  </Badge>
                </Button>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setIsWishlistOpen(true)}
                aria-label="Open wishlist"
              >
                <Heart className="h-5 w-5" />
                {wishlistItems.length > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground">
                    {wishlistItems.length}
                  </Badge>
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setIsCartOpen(true)}
                aria-label="Open cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground">
                    {totalItems}
                  </Badge>
                )}
              </Button>

              {user ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1"
                    onClick={() => setIsProfileOpen(true)}
                  >
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline text-sm">
                      {user.name.firstname}
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => dispatch(logout())}
                    className="bg-transparent"
                    disabled={authStatus === "pending"}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsLoginOpen(true)}
                  aria-label="Login"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
            </div>
          </div>

          <div className="md:hidden pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-9 bg-secondary border-0"
                value={filters.searchQuery}
                onChange={(e) =>
                  dispatch(filterProductsBySearchQuery(e.target.value))
                }
              />
            </div>
          </div>
        </div>
      </header>

      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
      <CartSidebar open={isCartOpen} onOpenChange={setIsCartOpen} />
      <WishlistSidebar open={isWishlistOpen} onOpenChange={setIsWishlistOpen} />
      <UserProfile
        open={isProfileOpen}
        onOpenChange={setIsProfileOpen}
        onOpenCart={handleProfileOpenCart}
        onOpenWishlist={handleProfileOpenWishlist}
        onOpenRecentlyViewed={handleProfileOpenRecentlyViewed}
      />
      <RecentlyViewedSidebar
        open={isRecentlyViewedOpen}
        onOpenChange={setIsRecentlyViewedOpen}
      />
    </>
  );
}
