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
type ReviewState = EntityState<Review, string> & { status: ReviewStatus };

const adapter = createEntityAdapter<Review>({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

const initialState: ReviewState = {
  ...adapter.getInitialState(),
  status: "idle",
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
      adapter.removeOne(state, action.payload);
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
          state.status = "success";
        },
        settled: (state) => {
          state.status = "idle";
        },
      })
      .addAsyncThunk(reviewAdded, {
        fulfilled: (state, action) => {
          adapter.addOne(state, action.payload);
        },
      });
  },
});

export default slice.reducer;

export const { reviewDeleted, reviewLiked } = slice.actions;

export const reviewsForProductFetched = createAppAsyncThunk(
  "reviews/fetchedForProduct",
  async (productId: number, thunkApi) => {
    const reviews = selectAllReviews(thunkApi.getState());
    const cache = findReviewsByProductId(reviews, productId);

    if (cache.length) {
      return [];
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const reviewsForProduct = MOCK_REVIEWS.filter(
      (review) => review.productId === productId,
    );

    return reviewsForProduct;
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

const { selectAll: selectAllReviews } = adapter.getSelectors(
  (state: RootState) => state.reviews,
);

export const selectProductAverageRating = (
  state: RootState,
  productId: number | undefined,
) => {
  const reviews = selectAllReviews(state);
  const reviewsByProduct = findReviewsByProductId(reviews, productId);

  if (reviewsByProduct.length === 0) return 0;

  return (
    reviewsByProduct.reduce((sum, r) => sum + r.rating, 0) /
    reviewsByProduct.length
  );
};

export const selectProductReviewsCount = (
  state: RootState,
  productId: number | undefined,
) => {
  const reviews = selectAllReviews(state);
  return findReviewsByProductId(reviews, productId).length;
};

export const selectHasUserReviewed = (
  state: RootState,
  productId: number | undefined,
) => {
  const { auth } = state;

  if (!auth.user) return false;

  const reviews = selectAllReviews(state);

  return reviews.some(
    (r) => r.productId === productId && r.userId === auth.user?.id,
  );
};

export const makeSelectReviewsForProduct = () => {
  return createSelector(
    [
      (state: RootState) => state,
      (state: RootState, productId: number) => productId,
    ],
    (state, productId) => {
      const reviews = selectAllReviews(state);
      return findReviewsByProductId(reviews, productId);
    },
  );
};

/* 
  Listener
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
 It's util
*/

function findReviewsByProductId(
  reviews: Review[],
  productId: number | undefined,
) {
  return reviews.filter((r) => r.productId === productId);
}
