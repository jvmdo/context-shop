"use client";

import { AppStore, makeStore } from "@/store";
import { fetchProducts } from "@/store/slices/products-slice";
import { useRef } from "react";
import { Provider } from "react-redux";

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeRef = useRef<AppStore>(undefined);

  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore();
    storeRef.current.dispatch(fetchProducts());
  }

  return <Provider store={storeRef.current}>{children}</Provider>;
}
