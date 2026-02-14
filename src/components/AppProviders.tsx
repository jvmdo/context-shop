"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { CheckoutProvider } from "@/contexts/CheckoutContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ProductsProvider } from "@/contexts/ProductsContext";
import { RecentlyViewedProvider } from "@/contexts/RecentlyViewedContext";
import { ReviewsProvider } from "@/contexts/ReviewsContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { store } from "@/store";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReduxProvider store={store}>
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
    </ReduxProvider>
  );
}
