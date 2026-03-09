import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import { orderPlaced } from "@/store/slices/checkout-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { CartItem, Product } from "@/types";
import {
  createEntityAdapter,
  createSlice,
  isAnyOf,
  PayloadAction,
} from "@reduxjs/toolkit";

const adapter = createEntityAdapter<CartItem>();

const slice = createSlice({
  name: "cart",
  initialState: adapter.getInitialState(),
  reducers: {
    itemAdded: (state, action: PayloadAction<Product>) => {
      const id = action.payload.id;
      const item = state.entities[id];

      if (item) {
        item.quantity++;
      } else {
        adapter.addOne(state, { id, product: action.payload, quantity: 1 });
      }
    },
    itemRemoved: (state, action: PayloadAction<Product["id"]>) => {
      adapter.removeOne(state, action.payload);
    },
    itemQuantityUpdated: (
      state,
      action: PayloadAction<{
        productId: Product["id"];
        quantity: CartItem["quantity"];
      }>,
    ) => {
      if (action.payload.quantity <= 0) {
        adapter.removeOne(state, action.payload.productId);
      } else {
        adapter.updateOne(state, {
          id: action.payload.productId,
          changes: { quantity: action.payload.quantity },
        });
      }
    },
    cleared: (state) => {
      adapter.removeAll(state);
    },
  },
  selectors: {
    selectIsInCart: (state, itemId: number) => {
      return state.entities[itemId] !== undefined;
    },
    selectCartTotalItems: (state) => {
      return Object.values(state.entities).reduce(
        (total, item) => item.quantity + total,
        0,
      );
    },
    selectCartTotalPrice: (state) => {
      return Object.values(state.entities).reduce((total, item) => {
        return item.quantity * item.product.price + total;
      }, 0);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(orderPlaced.fulfilled, (state) => {
      adapter.removeAll(state);
    });
  },
});

export default slice.reducer;

export const {
  itemAdded: cartItemAdded,
  cleared: cartCleared,
  itemRemoved: cartItemRemoved,
  itemQuantityUpdated: cartItemQuantityUpdated,
} = slice.actions;

export const { selectAll: selectCartItems } = adapter.getSelectors(
  (state: RootState) => state.cart,
);
export const { selectIsInCart, selectCartTotalItems, selectCartTotalPrice } =
  slice.selectors;

export const cartListener = (startAppListening: AppStartListening) => {
  startAppListening({
    matcher: isAnyOf(cartItemAdded, cartItemRemoved, cartItemQuantityUpdated),
    effect: (action, listenerApi) => {
      if (action.type === cartItemAdded.type) {
        listenerApi.dispatch(
          notificationAdded("success", "Item added to cart"),
        );
      }
      if (action.type === cartItemRemoved.type) {
        listenerApi.dispatch(
          notificationAdded("warning", "Item removed from cart"),
        );
      }
      if (action.type === cartItemQuantityUpdated.type) {
        if (listenerApi.getState().cart.ids.length === 0) {
          listenerApi.dispatch(
            notificationAdded("warning", "Item removed from cart"),
          );
        }
      }
    },
  });
};
