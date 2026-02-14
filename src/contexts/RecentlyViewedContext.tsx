"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { Product, RecentlyViewedEntry } from "@/types";
import { useProducts } from "./ProductsContext";

const MAX_RECENT = 8;

interface RecentlyViewedState {
  entries: RecentlyViewedEntry[];
}

type RecentlyViewedAction =
  | { type: "VIEW_PRODUCT"; payload: { productId: number; viewedAt: number } }
  | { type: "CLEAR_HISTORY" };

const recentlyViewedReducer = (
  state: RecentlyViewedState,
  action: RecentlyViewedAction
): RecentlyViewedState => {
  switch (action.type) {
    case "VIEW_PRODUCT": {
      const filtered = state.entries.filter(
        (e) => e.productId !== action.payload.productId
      );
      const updated = [
        {
          productId: action.payload.productId,
          viewedAt: action.payload.viewedAt,
        },
        ...filtered,
      ].slice(0, MAX_RECENT);
      return { ...state, entries: updated };
    }
    case "CLEAR_HISTORY":
      return { ...state, entries: [] };
    default:
      return state;
  }
};

const initialState: RecentlyViewedState = {
  entries: [],
};

interface RecentlyViewedContextType extends RecentlyViewedState {
  trackView: (productId: number) => void;
  clearHistory: () => void;
  recentProducts: Product[];
}

const RecentlyViewedContext = createContext<
  RecentlyViewedContextType | undefined
>(undefined);

export function RecentlyViewedProvider({
  children,
}: { children: ReactNode }) {
  const [state, dispatch] = useReducer(recentlyViewedReducer, initialState);
  const { getProductById } = useProducts();

  const trackView = useCallback((productId: number) => {
    dispatch({
      type: "VIEW_PRODUCT",
      payload: { productId, viewedAt: Date.now() },
    });
  }, []);

  const clearHistory = useCallback(() => {
    dispatch({ type: "CLEAR_HISTORY" });
  }, []);

  const recentProducts = useMemo(() => {
    return state.entries
      .map((entry) => getProductById(entry.productId))
      .filter((p): p is Product => p !== undefined);
  }, [state.entries, getProductById]);

  return (
    <RecentlyViewedContext.Provider
      value={{
        ...state,
        trackView,
        clearHistory,
        recentProducts,
      }}
    >
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export function useRecentlyViewed() {
  const context = useContext(RecentlyViewedContext);
  if (!context) {
    throw new Error(
      "useRecentlyViewed must be used within a RecentlyViewedProvider"
    );
  }
  return context;
}
