"use client";

import { CartProvider } from "@/contexts/CartContext";
import { CheckoutProvider } from "@/contexts/CheckoutContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { RecentlyViewedProvider } from "@/contexts/RecentlyViewedContext";
import { ReviewsProvider } from "@/contexts/ReviewsContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { store } from "@/store";
import { fetchProducts } from "@/store/slices/products-slice";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";

export function AppProviders({ children }: { children: ReactNode }) {
  store.dispatch(fetchProducts());

  return (
    <ReduxProvider store={store}>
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
    </ReduxProvider>
  );
}
