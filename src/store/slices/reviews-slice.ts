import { MOCK_REVIEWS } from "@/lib/mock-data";
import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { createAppAsyncThunk } from "@/store/with-types";
import { CreateReview, Review } from "@/types";
import {
  createEntityAdapter,
  createSelector,
  createSlice,
  EntityState,
  PayloadAction,
} from "@reduxjs/toolkit";

type ReviewStatus = "idle" | "pending" | "success";
type ReviewState = EntityState<Review, string> & {
  status: ReviewStatus;
  byProduct: Record<number, string[]>; // Secondary index: 1 productId -> N reviewId
};

const adapter = createEntityAdapter<Review>({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

const initialState: ReviewState = {
  ...adapter.getInitialState(),
  status: "idle",
  byProduct: {},
};

const slice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    reviewLiked: (state, action: PayloadAction<Review["id"]>) => {
      const likes = (state.entities[action.payload]?.helpful || 0) + 1;

      adapter.updateOne(state, {
        id: action.payload,
        changes: { helpful: likes },
      });
    },
    reviewDeleted: (state, action: PayloadAction<Review["id"]>) => {
      const review = state.entities[action.payload];

      adapter.removeOne(state, action.payload);

      if (review) removeFromIndex(state.byProduct, review);
    },
  },
  extraReducers: (builder) => {
    builder
      .addAsyncThunk(reviewsForProductFetched, {
        pending: (state) => {
          state.status = "pending";
        },
        fulfilled: (state, action) => {
          adapter.addMany(state, action.payload);
          indexReviews(state.byProduct, action.payload);
          state.status = "success";
        },
      })
      .addAsyncThunk(reviewAdded, {
        fulfilled: (state, action) => {
          adapter.addOne(state, action.payload);
          indexReview(state.byProduct, action.payload);
        },
      });
  },
});

export default slice.reducer;

export const { reviewDeleted, reviewLiked } = slice.actions;

/* 
  SELECTORS
*/

const selectors = adapter.getSelectors((state: RootState) => state.reviews);

export const { selectById: selectReviewById } = selectors;

export const makeSelectReviewIds = () =>
  createSelector(
    [
      (state: RootState) => state.reviews.byProduct,
      (_: RootState, productId: number) => productId,
    ],
    (byProduct, productId) => byProduct[productId] ?? [],
  );

export const selectProductAverageRating = createSelector(
  [
    (state: RootState) => state.reviews.byProduct,
    (state: RootState) => state.reviews.entities,
    (_: RootState, productId: number) => productId,
  ],
  (byProduct, entities, productId) => {
    const ids = byProduct[productId];
    if (!ids?.length) return 0;
    const sum = ids.reduce((acc, id) => acc + (entities[id]?.rating ?? 0), 0);
    return sum / ids.length;
  },
);

export const selectProductReviewsCount = createSelector(
  [
    (state: RootState) => state.reviews.byProduct,
    (_: RootState, productId: number) => productId,
  ],
  (byProduct, productId) => byProduct[productId]?.length ?? 0,
);

export const selectHasUserReviewed = createSelector(
  [
    (state: RootState) => state.reviews.byProduct,
    (state: RootState) => state.reviews.entities,
    (state: RootState) => state.auth.user,
    (_: RootState, productId: number) => productId,
  ],
  (byProduct, entities, user, productId) => {
    if (!user) return false;
    const ids = byProduct[productId] ?? [];
    return ids.some((id) => entities[id]?.userId === user.id);
  },
);

/* 
  THUNKS
*/

export const reviewsForProductFetched = createAppAsyncThunk(
  "reviews/fetchedForProduct",
  async (productId: number) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return MOCK_REVIEWS.filter((review) => review.productId === productId);
  },
);

export const reviewAdded = createAppAsyncThunk(
  "reviews/added",
  async (payload: CreateReview, thunkApi) => {
    const state = thunkApi.getState();
    const { auth } = state;

    if (!auth.user) {
      thunkApi.dispatch(
        notificationAdded("warning", "Please log in to write a review"),
      );
      throw new Error();
    }

    if (selectHasUserReviewed(state, payload.productId)) {
      thunkApi.dispatch(
        notificationAdded("warning", "You have already reviewed this product"),
      );
      throw new Error();
    }

    const review: Review = {
      ...payload,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: auth.user.id,
      username: auth.user.username,
      createdAt: Date.now(),
      helpful: 0,
    };

    thunkApi.dispatch(notificationAdded("success", "Review submitted!"));

    return review;
  },
);

/* 
  LISTENERS
*/

export const reviewsListener = (startAppListening: AppStartListening) => {
  startAppListening({
    actionCreator: reviewDeleted,
    effect: (_, listenerApi) => {
      listenerApi.dispatch(notificationAdded("info", "Review deleted"));
    },
  });
};

/* 
  HELPERS
*/

// Helper to add IDs into the index maintaining sort order (desc createdAt)
function indexReview(byProduct: Record<number, string[]>, review: Review) {
  const bucket = byProduct[review.productId] ?? [];

  if (bucket.includes(review.id)) return; // Prevents duplication

  byProduct[review.productId] = [review.id, ...bucket];
}

function indexReviews(byProduct: Record<number, string[]>, reviews: Review[]) {
  // reviews already arrive sorted desc from the thunk
  for (const review of reviews) {
    const bucket = byProduct[review.productId] ?? [];

    if (bucket.includes(review.id)) continue; // Prevents duplication

    bucket.push(review.id);
    byProduct[review.productId] = bucket;
  }
}

function removeFromIndex(byProduct: Record<number, string[]>, review: Review) {
  const bucket = byProduct[review.productId];

  if (!bucket) return;

  byProduct[review.productId] = bucket.filter((id) => id !== review.id);
}
