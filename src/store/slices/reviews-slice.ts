import { MOCK_REVIEWS } from "@/lib/mock-data";
import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { createAppAsyncThunk } from "@/store/with-types";
import { CreateReview, Review } from "@/types";
import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ReviewsState {
  reviews: Review[];
  status: "idle" | "pending" | "success";
}

const initialState: ReviewsState = {
  reviews: [],
  status: "idle",
};

const slice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    reviewLiked: (state, action: PayloadAction<string>) => {
      const review = state.reviews.find((r) => r.id === action.payload);
      if (review) {
        review.helpful++;
      }
    },
    reviewDeleted: (state, action: PayloadAction<string>) => {
      const index = state.reviews.findIndex((r) => r.id !== action.payload);
      if (index !== -1) {
        state.reviews.splice(index, 1);
      }
    },
  },
  selectors: {
    selectProductAverageRating: (state, productId: number | undefined) => {
      const reviews = findReviewsByProductId(state.reviews, productId);
      if (reviews.length === 0) return 0;
      return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    },
    selectProductReviewsCount: (state, productId: number | undefined) => {
      return findReviewsByProductId(state.reviews, productId).length;
    },
  },
  extraReducers: (builder) => {
    builder
      .addAsyncThunk(reviewsForProductFetched, {
        pending: (state) => {
          state.status = "pending";
        },
        fulfilled: (state, action) => {
          state.reviews.push(...action.payload);
          state.status = "success";
        },
        settled: (state) => {
          state.status = "idle";
        },
      })
      .addAsyncThunk(reviewAdded, {
        fulfilled: (state, action) => {
          state.reviews.push(action.payload);
        },
      });
  },
});

export default slice.reducer;

export const { reviewDeleted, reviewLiked } = slice.actions;

export const reviewsForProductFetched = createAppAsyncThunk(
  "reviews/fetchedForProduct",
  async (productId: number, thunkApi) => {
    const state = thunkApi.getState();
    const cache = findReviewsByProductId(state.reviews.reviews, productId);

    if (cache.length) {
      return [];
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const reviews = MOCK_REVIEWS.filter(
      (review) => review.productId === productId,
    );

    return reviews;
  },
  {
    condition(productId: number, thunkApi) {
      const state = thunkApi.getState();
      const reviewsStatus = state.reviews.status;
      if (reviewsStatus !== "idle") {
        return false;
      }
    },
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

export const { selectProductAverageRating, selectProductReviewsCount } =
  slice.selectors;

export const selectHasUserReviewed = (
  state: RootState,
  productId: number | undefined,
) => {
  const { auth, reviews } = state;

  if (!auth.user) return false;

  return reviews.reviews.some(
    (r) => r.productId === productId && r.userId === auth.user?.id,
  );
};

export const makeSelectReviewsForProduct = () => {
  return createSelector(
    [
      (state: RootState) => state.reviews,
      (state: RootState, productId: number) => productId,
    ],
    (state, productId) => findReviewsByProductId(state.reviews, productId),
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
