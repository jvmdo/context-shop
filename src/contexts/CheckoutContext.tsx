"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuthUser } from "@/store/slices/auth-slice";
import {
  clearCart,
  selectCartItems,
  selectCartTotalPrice,
} from "@/store/slices/cart-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import type { CartItem, CheckoutStep, Order, ShippingInfo } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

interface CheckoutState {
  step: CheckoutStep;
  shippingInfo: ShippingInfo;
  orders: Order[];
  isProcessing: boolean;
}

type CheckoutAction =
  | { type: "SET_STEP"; payload: CheckoutStep }
  | { type: "SET_SHIPPING"; payload: Partial<ShippingInfo> }
  | { type: "PROCESS_START" }
  | { type: "PROCESS_SUCCESS"; payload: Order }
  | { type: "PROCESS_FAILURE" }
  | { type: "RESET" };

const emptyShipping: ShippingInfo = {
  fullName: "",
  address: "",
  city: "",
  zipCode: "",
  country: "",
};

const checkoutReducer = (
  state: CheckoutState,
  action: CheckoutAction,
): CheckoutState => {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.payload };
    case "SET_SHIPPING":
      return {
        ...state,
        shippingInfo: { ...state.shippingInfo, ...action.payload },
      };
    case "PROCESS_START":
      return { ...state, isProcessing: true };
    case "PROCESS_SUCCESS":
      return {
        ...state,
        isProcessing: false,
        orders: [action.payload, ...state.orders],
        step: "confirmation",
        shippingInfo: emptyShipping,
      };
    case "PROCESS_FAILURE":
      return { ...state, isProcessing: false };
    case "RESET":
      return { ...state, step: "idle", shippingInfo: emptyShipping };
    default:
      return state;
  }
};

const initialState: CheckoutState = {
  step: "idle",
  shippingInfo: emptyShipping,
  orders: [],
  isProcessing: false,
};

interface CheckoutContextType extends CheckoutState {
  startCheckout: () => void;
  goToStep: (step: CheckoutStep) => void;
  updateShipping: (info: Partial<ShippingInfo>) => void;
  placeOrder: () => Promise<boolean>;
  resetCheckout: () => void;
  orderCount: number;
  lastOrder: Order | null;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(
  undefined,
);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(checkoutReducer, initialState);

  const user = useAppSelector(selectAuthUser);
  const appDispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const totalPrice = useAppSelector(selectCartTotalPrice);

  const startCheckout = useCallback(() => {
    if (!user) {
      appDispatch(
        notificationAdded("warning", "Please log in before checking out"),
      );
      return;
    }
    if (cartItems.length === 0) {
      appDispatch(notificationAdded("warning", "Your cart is empty"));
      return;
    }
    dispatch({ type: "SET_STEP", payload: "shipping" });
  }, [user, cartItems.length, notificationAdded]);

  const goToStep = useCallback((step: CheckoutStep) => {
    dispatch({ type: "SET_STEP", payload: step });
  }, []);

  const updateShipping = useCallback((info: Partial<ShippingInfo>) => {
    dispatch({ type: "SET_SHIPPING", payload: info });
  }, []);

  const placeOrder = useCallback(async (): Promise<boolean> => {
    if (!user) return false;

    dispatch({ type: "PROCESS_START" });

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const success = Math.random() > 0.1;

    if (success) {
      const order: Order = {
        id: `ORD-${Date.now().toString(36).toUpperCase()}`,
        items: cartItems as CartItem[],
        shipping: state.shippingInfo,
        total: totalPrice,
        placedAt: Date.now(),
      };
      dispatch({ type: "PROCESS_SUCCESS", payload: order });
      appDispatch(clearCart());
      appDispatch(
        notificationAdded("success", `Order ${order.id} placed successfully!`),
      );
      return true;
    }
    dispatch({ type: "PROCESS_FAILURE" });
    appDispatch(
      notificationAdded("error", "Payment failed. Please try again."),
    );
    return false;
  }, [
    user,
    cartItems,
    state.shippingInfo,
    totalPrice,
    clearCart,
    notificationAdded,
  ]);

  const resetCheckout = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const orderCount = useMemo(() => state.orders.length, [state.orders]);

  const lastOrder = useMemo(
    () => (state.orders.length > 0 ? state.orders[0] : null),
    [state.orders],
  );

  return (
    <CheckoutContext.Provider
      value={{
        ...state,
        startCheckout,
        goToStep,
        updateShipping,
        placeOrder,
        resetCheckout,
        orderCount,
        lastOrder,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return context;
}
