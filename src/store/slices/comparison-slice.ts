import { AppStartListening } from "@/store/listener-middleware";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { ComparisonSlot, Product } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const MAX_COMPARE = 3;

interface ComparisonState {
  slots: ComparisonSlot[];
}

const initialState: ComparisonState = {
  slots: [],
};

const slice = createSlice({
  name: "comparison",
  initialState,
  reducers: {
    slotAdded: {
      prepare: (product: Product) => {
        return { payload: { product, addedAt: Date.now() } };
      },
      reducer: (state, action: PayloadAction<ComparisonSlot>) => {
        if (state.slots.length >= MAX_COMPARE) {
          return state;
        }

        const slotIndex = findSlotIndex(state.slots, action.payload.product.id);

        if (slotIndex !== -1) {
          return state;
        }

        state.slots.push(action.payload);
      },
    },
    slotRemoved: (state, action: PayloadAction<Product["id"]>) => {
      const slotIndex = findSlotIndex(state.slots, action.payload);

      if (slotIndex !== -1) {
        state.slots.splice(slotIndex, 1);
      }
    },
    slotToggled: {
      prepare: (product: Product) => {
        return { payload: { product, addedAt: Date.now() } };
      },
      reducer: (state, action: PayloadAction<ComparisonSlot>) => {
        const slotIndex = findSlotIndex(state.slots, action.payload.product.id);

        if (slotIndex === -1) {
          if (state.slots.length >= MAX_COMPARE) {
            return state;
          }
          state.slots.push(action.payload);
        } else {
          state.slots.splice(slotIndex, 1);
        }
      },
    },
    slotsCleared: (state) => {
      state.slots = [];
    },
  },
  selectors: {
    selectComparisonSlots: (state) => state.slots,
    selectComparisonCount: (state) => state.slots.length,
    selectCanAddToComparison: (state) => state.slots.length < MAX_COMPARE,
    selectIsInComparison: (state, productId: number) => {
      return findSlotIndex(state.slots, productId) !== -1;
    },
  },
});

export default slice.reducer;

export const {
  slotAdded: comparisonSlotAdded,
  slotsCleared: comparisonSlotsCleared,
  slotRemoved: comparisonSlotRemoved,
  slotToggled: comparisonSlotToggled,
} = slice.actions;

export const {
  selectCanAddToComparison,
  selectComparisonCount,
  selectComparisonSlots,
  selectIsInComparison,
} = slice.selectors;

export const comparisonListener = (startAppListener: AppStartListening) => {
  startAppListener({
    predicate: (action) => action.type.startsWith("comparison/"),
    effect: (action, listenerApi) => {
      const slotsBefore = listenerApi.getOriginalState().comparison.slots;
      const slotsAfter = listenerApi.getState().comparison.slots;
      const product = (action.payload as ComparisonSlot)?.product;

      if (slotsAfter.length === 0) {
        listenerApi.dispatch(notificationAdded("info", "Comparison cleared"));
        return;
      }

      if (slotsBefore.length < slotsAfter.length) {
        listenerApi.dispatch(
          notificationAdded("success", `${product?.title} added to comparison`),
        );

        return;
      }

      if (slotsBefore.length > slotsAfter.length) {
        const productId = (product ? product.id : action.payload) as number;
        const slotIndex = findSlotIndex(slotsBefore, productId);
        const deletedProduct = slotsBefore[slotIndex]?.product;

        listenerApi.dispatch(
          notificationAdded(
            "info",
            `${deletedProduct?.title} removed from comparison`,
          ),
        );

        return;
      }

      if (slotsBefore.length > MAX_COMPARE) {
        listenerApi.dispatch(
          notificationAdded(
            "warning",
            `You can compare up to ${MAX_COMPARE} products at a time`,
          ),
        );

        return;
      }

      if (slotsBefore.length === slotsAfter.length) {
        listenerApi.dispatch(
          notificationAdded(
            "info",
            `${product?.title} is already in comparison`,
          ),
        );
      }
    },
  });
};

/* 
  Utility
*/
function findSlotIndex(slots: ComparisonSlot[], productId: number) {
  return slots.findIndex((slot) => slot.product.id === productId);
}
