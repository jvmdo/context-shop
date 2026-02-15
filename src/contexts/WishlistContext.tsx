"use client";

import { useAppDispatch } from "@/store/hooks";
import { notificationAdded } from "@/store/slices/notifications-slice";
import type { Product } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

interface WishlistState {
  items: Product[];
}

type WishlistAction =
  | { type: "ADD_ITEM"; payload: Product }
  | { type: "REMOVE_ITEM"; payload: number }
  | { type: "CLEAR_WISHLIST" };

const wishlistReducer = (
  state: WishlistState,
  action: WishlistAction,
): WishlistState => {
  switch (action.type) {
    case "ADD_ITEM":
      if (state.items.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return { ...state, items: [...state.items, action.payload] };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case "CLEAR_WISHLIST":
      return { ...state, items: [] };

    default:
      return state;
  }
};

const initialState: WishlistState = {
  items: [],
};

interface WishlistContextType extends WishlistState {
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: number) => boolean;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  // const { addNotification } = useNotifications();
  const appDispatch = useAppDispatch();
  const { user } = useAuth();

  const addToWishlist = useCallback(
    (product: Product) => {
      if (!user) {
        appDispatch(
          notificationAdded("warning", "Please login to add items to wishlist"),
        );
        return;
      }
      dispatch({ type: "ADD_ITEM", payload: product });
      appDispatch(
        notificationAdded("success", `${product.title} added to wishlist!`),
      );
    },
    [user],
  );

  const removeFromWishlist = useCallback(
    (productId: number) => {
      const item = state.items.find((i) => i.id === productId);
      dispatch({ type: "REMOVE_ITEM", payload: productId });
      if (item) {
        appDispatch(
          notificationAdded("info", `${item.title} removed from wishlist`),
        );
      }
    },
    [state.items],
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      if (!user) {
        appDispatch(
          notificationAdded("warning", "Please login to use wishlist"),
        );
        return;
      }

      if (state.items.some((item) => item.id === product.id)) {
        dispatch({ type: "REMOVE_ITEM", payload: product.id });
        appDispatch(
          notificationAdded("info", `${product.title} removed from wishlist`),
        );
      } else {
        dispatch({ type: "ADD_ITEM", payload: product });
        appDispatch(
          notificationAdded("success", `${product.title} added to wishlist!`),
        );
      }
    },
    [state.items, user],
  );

  const isInWishlist = useCallback(
    (productId: number) => state.items.some((item) => item.id === productId),
    [state.items],
  );

  const clearWishlist = useCallback(() => {
    dispatch({ type: "CLEAR_WISHLIST" });
    appDispatch(notificationAdded("info", "Wishlist cleared"));
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        ...state,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
