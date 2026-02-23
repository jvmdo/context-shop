import { RootState } from "@/store";
import { selectRecentlyViewedProducts } from "@/store/slices/products-slice";
import { RecentlyViewedEntry } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const MAX_RECENT = 8;

interface RecentlyViewedState {
  entries: RecentlyViewedEntry[];
}

const initialState: RecentlyViewedState = {
  entries: [],
};

const slice = createSlice({
  name: "recently-viewed",
  initialState,
  reducers: {
    productViewed: {
      prepare: (productId: number) => {
        return { payload: { productId, viewedAt: Date.now() } };
      },
      reducer: (state, action: PayloadAction<RecentlyViewedEntry>) => {
        let entry = action.payload;

        const entryIndex = state.entries.findIndex(
          (e) => e.productId === entry.productId,
        );

        if (entryIndex !== -1) {
          entry = state.entries.splice(entryIndex, 1)[0];
        }

        state.entries.unshift(entry);
      },
    },
    historyCleared: (state) => {
      state.entries = [];
    },
  },
});

export default slice.reducer;

export const { historyCleared: recentProductsHistoryCleared, productViewed } =
  slice.actions;

export const selectRecentProducts = (state: RootState) => {
  const productIds = state.recentlyViewed.entries.map(
    ({ productId }) => productId,
  );
  return selectRecentlyViewedProducts(state, productIds);
};
