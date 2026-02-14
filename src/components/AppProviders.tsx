"use client";

import type { ReactNode } from "react";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProductsProvider } from "@/contexts/ProductsContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { CheckoutProvider } from "@/contexts/CheckoutContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { RecentlyViewedProvider } from "@/contexts/RecentlyViewedContext";
import { ReviewsProvider } from "@/contexts/ReviewsContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <NotificationProvider>
      <AuthProvider>
        <ProductsProvider>
          <CartProvider>
            <WishlistProvider>
              <CheckoutProvider>
                <ComparisonProvider>
                  <RecentlyViewedProvider>
                    <ReviewsProvider>{children}</ReviewsProvider>
                  </RecentlyViewedProvider>
                </ComparisonProvider>
              </CheckoutProvider>
            </WishlistProvider>
          </CartProvider>
        </ProductsProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}
