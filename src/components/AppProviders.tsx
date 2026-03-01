"use client";

import { store } from "@/store";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";

export function AppProviders({ children }: { children: ReactNode }) {
  return <ReduxProvider store={store}>{children}</ReduxProvider>;
}
