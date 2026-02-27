import { AppStartListening } from "@/store/listener-middleware";
import { selectCartTotalPrice } from "@/store/slices/cart-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { createAppAsyncThunk } from "@/store/with-types";
import { CartItem, CheckoutStep, Order, ShippingInfo } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CheckoutState {
  step: CheckoutStep;
  orders: Order[];
  status: "idle" | "pending" | "success" | "failed";
  error?: string;
}

const initialState: CheckoutState = {
  step: "idle",
  orders: [],
  status: "idle",
};

const slice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setStep: (state, action: PayloadAction<CheckoutStep>) => {
      state.step = action.payload;
    },
    reset: (state) => {
      state.step = "idle";
    },
  },
  selectors: {
    selectCheckoutState: (state) => state,
    selectCheckoutOrders: (state) => state.orders,
    selectStep: (state) => state.step,
    selectOrdersCount: (state) => state.orders.length,
    selectLastOrder: (state) =>
      state.orders.length > 0 ? state.orders[0] : null,
  },
  extraReducers: (builder) => {
    builder
      .addAsyncThunk(checkoutStarted, {
        fulfilled: (state, action) => {
          state.step = action.payload;
        },
      })
      .addAsyncThunk(orderPlaced, {
        pending: (state) => {
          state.status = "pending";
        },
        fulfilled: (state, action) => {
          state.status = "success";
          state.step = "confirmation";
          state.orders = [action.payload, ...state.orders];
        },
        rejected: (state, action) => {
          state.status = "failed";
          state.error = action.error.message;
        },
      });
  },
});

export default slice.reducer;

export const { reset: checkoutReset, setStep: checkoutStepChanged } =
  slice.actions;

export const checkoutStarted = createAppAsyncThunk(
  "checkout/started",
  async (_, thunkApi) => {
    const state = thunkApi.getState();
    const { auth, cart } = state;

    if (!auth.user) {
      thunkApi.dispatch(
        notificationAdded("warning", "Please log in before checking out"),
      );
      throw new Error();
    }

    if (cart.items.length === 0) {
      thunkApi.dispatch(notificationAdded("warning", "Your cart is empty"));
      throw new Error();
    }

    return "shipping" as CheckoutStep;
  },
);

export const orderPlaced = createAppAsyncThunk(
  "checkout/order-placed",
  async (shippingInfo: ShippingInfo, thunkApi) => {
    const state = thunkApi.getState();
    const { auth, cart, checkout } = state;
    const totalPrice = selectCartTotalPrice({ cart });

    if (!auth.user) {
      throw new Error("User not logged in.", { cause: "auth" });
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const success = Math.random() > 0.1;

    if (!success) {
      throw new Error("Payment failed. Please try again.", {
        cause: "payment",
      });
    }

    const order: Order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      items: cart.items as CartItem[],
      shipping: shippingInfo,
      total: totalPrice,
      placedAt: Date.now(),
    };
    return order;
  },
);

export const {
  selectCheckoutOrders,
  selectCheckoutState,
  selectLastOrder,
  selectOrdersCount,
  selectStep: selectCheckoutStep,
} = slice.selectors;

export const checkoutListener = (startAppListening: AppStartListening) => {
  startAppListening({
    actionCreator: orderPlaced.fulfilled,
    effect: (action, listenerApi) => {
      const order = action.payload;
      listenerApi.dispatch(
        notificationAdded("success", `Order ${order.id} placed successfully!`),
      );
    },
  });

  startAppListening({
    actionCreator: orderPlaced.rejected,
    effect: (action, listenerApi) => {
      listenerApi.dispatch(
        notificationAdded("error", action.error.message as string),
      );
    },
  });
};
