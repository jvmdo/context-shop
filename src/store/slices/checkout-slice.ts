import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import {
  selectCartItems,
  selectCartTotalPrice,
} from "@/store/slices/cart-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { createAppAsyncThunk } from "@/store/with-types";
import { CheckoutStep, Order, ShippingInfo } from "@/types";
import {
  createEntityAdapter,
  createSlice,
  EntityState,
  PayloadAction,
} from "@reduxjs/toolkit";

type CheckoutSupplementaryState = {
  step: CheckoutStep;
  status: "idle" | "pending" | "success" | "failed";
  error?: string;
};

type CheckoutState = EntityState<Order, string> & CheckoutSupplementaryState;

const adapter = createEntityAdapter<Order>({
  sortComparer: (a, b) => b.placedAt - a.placedAt,
});

const initialState: CheckoutState = {
  ...adapter.getInitialState(),
  step: "idle",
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
    selectLastOrder: (state) => {
      return state.ids.length > 0 ? state.entities[state.ids[0]] : null;
    },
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
          adapter.addOne(state, action.payload);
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
    const cartItems = selectCartItems(state);
    const { auth } = state;

    if (!auth.user) {
      thunkApi.dispatch(
        notificationAdded("warning", "Please log in before checking out"),
      );
      throw new Error();
    }

    if (cartItems.length === 0) {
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
    const { auth, cart } = state;
    const totalPrice = selectCartTotalPrice({ cart });
    const cartItems = selectCartItems(state);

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
      items: cartItems,
      shipping: shippingInfo,
      total: totalPrice,
      placedAt: Date.now(),
    };

    return order;
  },
);

export const { selectLastOrder } = slice.selectors;

export const { selectAll: selectOrders, selectTotal: selectOrdersCount } =
  adapter.getSelectors((state: RootState) => state.checkout);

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
