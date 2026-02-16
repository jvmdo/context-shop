"use client";

import { useAppSelector } from "@/store/hooks";
import { selectRecentlyViewedProducts } from "@/store/slices/products-slice";
import type { Product, RecentlyViewedEntry } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from "react";

const MAX_RECENT = 8;

interface RecentlyViewedState {
  entries: RecentlyViewedEntry[];
}

type RecentlyViewedAction =
  | { type: "VIEW_PRODUCT"; payload: { productId: number; viewedAt: number } }
  | { type: "CLEAR_HISTORY" };

const recentlyViewedReducer = (
  state: RecentlyViewedState,
  action: RecentlyViewedAction,
): RecentlyViewedState => {
  switch (action.type) {
    case "VIEW_PRODUCT": {
      const filtered = state.entries.filter(
        (e) => e.productId !== action.payload.productId,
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

export function RecentlyViewedProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(recentlyViewedReducer, initialState);
  const productIds = state.entries.map(({ productId }) => productId);
  const recentProducts = useAppSelector((state) =>
    selectRecentlyViewedProducts(state, productIds),
  );

  const trackView = useCallback((productId: number) => {
    dispatch({
      type: "VIEW_PRODUCT",
      payload: { productId, viewedAt: Date.now() },
    });
  }, []);

  const clearHistory = useCallback(() => {
    dispatch({ type: "CLEAR_HISTORY" });
  }, []);

  // const recentProducts = useMemo(() => {
  //   return state.entries
  //     .map((entry) => products.find((p) => p.id === entry.productId))
  //     .filter((p): p is Product => p !== undefined);
  // }, [state.entries, products]);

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
      "useRecentlyViewed must be used within a RecentlyViewedProvider",
    );
  }
  return context;
}
