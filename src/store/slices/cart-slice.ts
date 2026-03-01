import { AppStartListening } from "@/store/listener-middleware";
import { orderPlaced } from "@/store/slices/checkout-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { CartItem, Product } from "@/types";
import { createSlice, isAnyOf, PayloadAction } from "@reduxjs/toolkit";

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const slice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const id = action.payload.id;
      const item = findItemInCart(state.items, id);

      if (item) {
        item.quantity++;
        return;
      }

      state.items.push({ product: action.payload, quantity: 1 });
    },
    removeFromCart: (state, action: PayloadAction<Product["id"]>) => {
      const items = removeItem(state.items, action.payload);
      state.items = items;
    },
    updateCartItemQuantity: (
      state,
      action: PayloadAction<{
        productId: Product["id"];
        quantity: CartItem["quantity"];
      }>,
    ) => {
      if (action.payload.quantity <= 0) {
        const items = removeItem(state.items, action.payload.productId);
        state.items = items;
        return;
      }

      const item = findItemInCart(state.items, action.payload.productId);

      if (item) {
        item.quantity = action.payload.quantity;
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
  selectors: {
    selectCartItems: (state) => state.items,
    selectIsInCart: (state, itemId: number) => {
      return findItemInCart(state.items, itemId) !== undefined;
    },
    selectCartTotalItems: (state) => {
      return state.items.reduce((total, item) => item.quantity + total, 0);
    },
    selectCartTotalPrice: (state) => {
      return state.items.reduce((total, item) => {
        return item.quantity * item.product.price + total;
      }, 0);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(orderPlaced.fulfilled, (state) => {
      state.items = [];
    });
  },
});

export default slice.reducer;

export const { addToCart, clearCart, removeFromCart, updateCartItemQuantity } =
  slice.actions;

export const {
  selectCartItems,
  selectIsInCart,
  selectCartTotalItems,
  selectCartTotalPrice,
} = slice.selectors;

export const cartListener = (startAppListening: AppStartListening) => {
  startAppListening({
    matcher: isAnyOf(addToCart, removeFromCart),
    effect: (action, listenerApi) => {
      if (action.type === addToCart.type) {
        listenerApi.dispatch(
          notificationAdded("success", "Item added to cart"),
        );
      }
      if (action.type === removeFromCart.type) {
        listenerApi.dispatch(
          notificationAdded("warning", "Item removed from cart"),
        );
      }
    },
  });
};

/* 
  This is utilities
*/

function findItemInCart(cart: CartItem[], itemId: number) {
  return cart.find((item) => item.product.id === itemId);
}

function removeItem(cart: CartItem[], itemId: number) {
  return cart.filter((item) => item.product.id !== itemId);
}
