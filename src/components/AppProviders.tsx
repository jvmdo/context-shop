"use client";

import { CheckoutProvider } from "@/contexts/CheckoutContext";
import { ReviewsProvider } from "@/contexts/ReviewsContext";
import { store } from "@/store";
import { fetchProducts } from "@/store/slices/products-slice";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";

export function AppProviders({ children }: { children: ReactNode }) {
  store.dispatch(fetchProducts());

  return (
    <ReduxProvider store={store}>
      <CheckoutProvider>
        <ReviewsProvider>{children}</ReviewsProvider>
      </CheckoutProvider>
    </ReduxProvider>
  );
}
