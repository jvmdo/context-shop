"use client";

import { store } from "@/store";
import { fetchProducts } from "@/store/slices/products-slice";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";

export function AppProviders({ children }: { children: ReactNode }) {
  store.dispatch(fetchProducts());

  return <ReduxProvider store={store}>{children}</ReduxProvider>;
}
