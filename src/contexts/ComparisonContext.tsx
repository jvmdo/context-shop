"use client";

import { useAppDispatch } from "@/store/hooks";
import { notificationAdded } from "@/store/slices/notifications-slice";
import type { ComparisonSlot, Product } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

const MAX_COMPARE = 3;

interface ComparisonState {
  slots: ComparisonSlot[];
  isModalOpen: boolean;
}

type ComparisonAction =
  | { type: "ADD_PRODUCT"; payload: ComparisonSlot }
  | { type: "REMOVE_PRODUCT"; payload: number }
  | { type: "CLEAR_ALL" }
  | { type: "TOGGLE_MODAL"; payload: boolean };

const comparisonReducer = (
  state: ComparisonState,
  action: ComparisonAction,
): ComparisonState => {
  switch (action.type) {
    case "ADD_PRODUCT": {
      if (state.slots.length >= MAX_COMPARE) return state;
      if (state.slots.some((s) => s.product.id === action.payload.product.id)) {
        return state;
      }
      return { ...state, slots: [...state.slots, action.payload] };
    }
    case "REMOVE_PRODUCT":
      return {
        ...state,
        slots: state.slots.filter((s) => s.product.id !== action.payload),
      };
    case "CLEAR_ALL":
      return { ...state, slots: [], isModalOpen: false };
    case "TOGGLE_MODAL":
      return { ...state, isModalOpen: action.payload };
    default:
      return state;
  }
};

const initialState: ComparisonState = {
  slots: [],
  isModalOpen: false,
};

interface ComparisonContextType extends ComparisonState {
  addToComparison: (product: Product) => void;
  removeFromComparison: (productId: number) => void;
  toggleComparison: (product: Product) => void;
  clearComparison: () => void;
  isInComparison: (productId: number) => boolean;
  openModal: () => void;
  closeModal: () => void;
  canAddMore: boolean;
  comparisonCount: number;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(
  undefined,
);

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(comparisonReducer, initialState);
  const appDispatch = useAppDispatch();

  const addToComparison = useCallback(
    (product: Product) => {
      if (state.slots.length >= MAX_COMPARE) {
        appDispatch(
          notificationAdded(
            "warning",
            `You can compare up to ${MAX_COMPARE} products at a time`,
          ),
        );
        return;
      }
      if (state.slots.some((s) => s.product.id === product.id)) {
        appDispatch(
          notificationAdded(
            "info",
            `${product.title} is already in comparison`,
          ),
        );
        return;
      }
      dispatch({
        type: "ADD_PRODUCT",
        payload: { product, addedAt: Date.now() },
      });
      appDispatch(
        notificationAdded("success", `${product.title} added to comparison`),
      );
    },
    [state.slots, notificationAdded],
  );

  const removeFromComparison = useCallback(
    (productId: number) => {
      const slot = state.slots.find((s) => s.product.id === productId);
      dispatch({ type: "REMOVE_PRODUCT", payload: productId });
      if (slot) {
        appDispatch(
          notificationAdded(
            "info",
            `${slot.product.title} removed from comparison`,
          ),
        );
      }
    },
    [state.slots, notificationAdded],
  );

  const toggleComparison = useCallback(
    (product: Product) => {
      if (state.slots.some((s) => s.product.id === product.id)) {
        removeFromComparison(product.id);
      } else {
        addToComparison(product);
      }
    },
    [state.slots, addToComparison, removeFromComparison],
  );

  const clearComparison = useCallback(() => {
    dispatch({ type: "CLEAR_ALL" });
    appDispatch(notificationAdded("info", "Comparison cleared"));
  }, [notificationAdded]);

  const isInComparison = useCallback(
    (productId: number) => state.slots.some((s) => s.product.id === productId),
    [state.slots],
  );

  const openModal = useCallback(() => {
    if (state.slots.length < 2) {
      appDispatch(
        notificationAdded("warning", "Add at least 2 products to compare"),
      );
      return;
    }
    dispatch({ type: "TOGGLE_MODAL", payload: true });
  }, [state.slots.length, notificationAdded]);

  const closeModal = useCallback(() => {
    dispatch({ type: "TOGGLE_MODAL", payload: false });
  }, []);

  const canAddMore = useMemo(
    () => state.slots.length < MAX_COMPARE,
    [state.slots.length],
  );

  const comparisonCount = useMemo(
    () => state.slots.length,
    [state.slots.length],
  );

  return (
    <ComparisonContext.Provider
      value={{
        ...state,
        addToComparison,
        removeFromComparison,
        toggleComparison,
        clearComparison,
        isInComparison,
        openModal,
        closeModal,
        canAddMore,
        comparisonCount,
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error("useComparison must be used within a ComparisonProvider");
  }
  return context;
}
