import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { Product } from "@/types";
import {
  createEntityAdapter,
  createSlice,
  PayloadAction,
} from "@reduxjs/toolkit";

const adapter = createEntityAdapter<Product>();

const slice = createSlice({
  name: "wishlist",
  initialState: adapter.getInitialState(),
  reducers: {
    itemAdded: (state, action: PayloadAction<Product>) => {
      adapter.addOne(state, action.payload);
    },
    itemRemoved: (state, action: PayloadAction<Product["id"]>) => {
      adapter.removeOne(state, action.payload);
    },
    itemToggled: (state, action: PayloadAction<Product>) => {
      const item = state.entities[action.payload.id];
      if (item) {
        adapter.removeOne(state, item.id);
      } else {
        adapter.addOne(state, action.payload);
      }
    },
    wishlistCleared: (state) => {
      adapter.removeAll(state);
    },
  },
  selectors: {
    selectIsInWishlist: (state, itemId: Product["id"]) => {
      return state.entities[itemId] !== undefined;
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

export const { selectIsInWishlist } = slice.selectors;
export const { selectAll: selectWishlistItems } = adapter.getSelectors(
  (state: RootState) => state.wishlist,
);

export const wishlistListener = (startAppListening: AppStartListening) => {
  startAppListening({
    actionCreator: wishlistItemAdded,
    effect: (action, listenerApi) => {
      listenerApi.dispatch(
        notificationAdded(
          "success",
          `${action.payload.title} added to wishlist!`,
        ),
      );
    },
  });

  startAppListening({
    actionCreator: wishlistItemRemoved,
    effect: (action, listenerApi) => {
      const { wishlist } = listenerApi.getOriginalState();
      const product = wishlist.entities[action.payload];
      listenerApi.dispatch(
        notificationAdded("info", `${product.title} removed from wishlist`),
      );
    },
  });

  startAppListening({
    actionCreator: wishlistItemToggled,
    effect: (action, listenerApi) => {
      const { wishlist } = listenerApi.getState();
      const product = action.payload;
      const isIn = wishlist.entities[product.id] !== undefined;
      listenerApi.dispatch(
        notificationAdded(
          isIn ? "success" : "info",
          isIn
            ? `${product.title} added to wishlist!`
            : `${product.title} removed from wishlist`,
        ),
      );
    },
  });

  startAppListening({
    actionCreator: wishlistCleared,
    effect: (_, listenerApi) => {
      listenerApi.dispatch(notificationAdded("info", "Wishlist cleared"));
    },
  });
};
