import { AppStartListening } from "@/store/listener-middleware";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { Product } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface WishlistState {
  items: Product[];
}

const initialState: WishlistState = {
  items: [],
};

const slice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    itemAdded: (state, action: PayloadAction<Product>) => {
      state.items.push(action.payload);
    },
    itemRemoved: (state, action: PayloadAction<Product["id"]>) => {
      const itemIndex = findItemIndex(state.items, action.payload);
      if (itemIndex !== -1) {
        state.items.splice(itemIndex, 1);
      }
    },
    itemToggled: (state, action: PayloadAction<Product>) => {
      const itemIndex = findItemIndex(state.items, action.payload.id);
      if (itemIndex !== -1) {
        state.items.splice(itemIndex, 1);
      } else {
        state.items.push(action.payload);
      }
    },
    wishlistCleared: (state) => {
      state.items = [];
    },
  },
  selectors: {
    selectWishlistItems: (state) => state.items,
    selectIsInWishlist: (state, itemId: Product["id"]) => {
      return findItemIndex(state.items, itemId) !== -1;
    },
  },
});

export default slice.reducer;

export const {
  itemAdded: wishlistItemAdded,
  itemRemoved: wishlistItemRemoved,
  itemToggled: wishlistItemToggled,
  wishlistCleared,
} = slice.actions;

export const { selectIsInWishlist, selectWishlistItems } = slice.selectors;

export const wishlistListener = (startAppListening: AppStartListening) => {
  startAppListening({
    predicate: (action) => action.type.startsWith("wishlist/"),
    effect: (action, listenerApi) => {
      const { wishlist } = listenerApi.getState();
      const { wishlist: beforeWishlist } = listenerApi.getOriginalState();
      const product = action.payload as Record<string, any>;
      const isIn = findItemIndex(wishlist.items, product.id) !== -1;

      if (action.type.includes("Added")) {
        listenerApi.dispatch(
          notificationAdded("success", `${product.title} added to wishlist!`),
        );
      }

      if (action.type.includes("Removed")) {
        const productId = action.payload as number;
        const productIndex = findItemIndex(beforeWishlist.items, productId);
        const product = beforeWishlist.items[productIndex];

        listenerApi.dispatch(
          notificationAdded("info", `${product.title} removed from wishlist`),
        );
      }

      if (action.type.includes("Toggled")) {
        listenerApi.dispatch(
          notificationAdded(
            isIn ? "success" : "info",
            isIn
              ? `${product.title} added to wishlist!`
              : `${product.title} removed from wishlist`,
          ),
        );
      }

      if (action.type.includes("Cleared")) {
        listenerApi.dispatch(notificationAdded("info", "Wishlist cleared"));
      }
    },
  });
};

/* 
  It's util!
*/

function findItemIndex(items: Product[], itemId: Product["id"]) {
  return items.findIndex((item) => item.id === itemId);
}
