import { RootState } from "@/store";
import { selectAllProducts } from "@/store/slices/products-slice";
import { RecentlyViewedEntry } from "@/types";
import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";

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

export const selectRecentProducts = createSelector(
  [selectAllProducts, (state: RootState) => state.recentlyViewed.entries],
  (products, entries) => {
    const productIds = entries.map(({ productId }) => productId);

    return productIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p) => p !== undefined);
  },
);
