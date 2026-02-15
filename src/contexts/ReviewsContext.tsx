"use client";

import { MOCK_REVIEWS } from "@/lib/mock-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuthUser } from "@/store/slices/auth-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import type { Review } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

interface ReviewsState {
  reviews: Review[];
}

type ReviewsAction =
  | { type: "ADD_REVIEW"; payload: Review }
  | { type: "MARK_HELPFUL"; payload: string }
  | { type: "DELETE_REVIEW"; payload: string };

const reviewsReducer = (
  state: ReviewsState,
  action: ReviewsAction,
): ReviewsState => {
  switch (action.type) {
    case "ADD_REVIEW":
      return { ...state, reviews: [action.payload, ...state.reviews] };
    case "MARK_HELPFUL":
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === action.payload ? { ...r, helpful: r.helpful + 1 } : r,
        ),
      };
    case "DELETE_REVIEW":
      return {
        ...state,
        reviews: state.reviews.filter((r) => r.id !== action.payload),
      };
    default:
      return state;
  }
};

const initialState: ReviewsState = {
  reviews: MOCK_REVIEWS,
};

interface ReviewsContextType extends ReviewsState {
  getReviewsForProduct: (productId: number) => Review[];
  getAverageRating: (productId: number) => number;
  getReviewCount: (productId: number) => number;
  addReview: (
    productId: number,
    rating: number,
    title: string,
    body: string,
  ) => void;
  markHelpful: (reviewId: string) => void;
  deleteReview: (reviewId: string) => void;
  hasUserReviewed: (productId: number) => boolean;
}

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reviewsReducer, initialState);
  const user = useAppSelector(selectAuthUser);
  const appDispatch = useAppDispatch();

  const getReviewsForProduct = useCallback(
    (productId: number) =>
      state.reviews
        .filter((r) => r.productId === productId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [state.reviews],
  );

  const getAverageRating = useCallback(
    (productId: number) => {
      const productReviews = state.reviews.filter(
        (r) => r.productId === productId,
      );
      if (productReviews.length === 0) return 0;
      return (
        productReviews.reduce((sum, r) => sum + r.rating, 0) /
        productReviews.length
      );
    },
    [state.reviews],
  );

  const getReviewCount = useCallback(
    (productId: number) =>
      state.reviews.filter((r) => r.productId === productId).length,
    [state.reviews],
  );

  const hasUserReviewed = useCallback(
    (productId: number) => {
      if (!user) return false;
      return state.reviews.some(
        (r) => r.productId === productId && r.userId === user.id,
      );
    },
    [state.reviews, user],
  );

  const addReview = useCallback(
    (productId: number, rating: number, title: string, body: string) => {
      if (!user) {
        appDispatch(
          notificationAdded("warning", "Please log in to write a review"),
        );
        return;
      }

      if (hasUserReviewed(productId)) {
        appDispatch(
          notificationAdded(
            "warning",
            "You have already reviewed this product",
          ),
        );
        return;
      }

      const review: Review = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        productId,
        userId: user.id,
        username: user.username,
        rating,
        title,
        body,
        createdAt: Date.now(),
        helpful: 0,
      };

      dispatch({ type: "ADD_REVIEW", payload: review });
      appDispatch(notificationAdded("success", "Review submitted!"));
    },
    [user, notificationAdded, hasUserReviewed],
  );

  const markHelpful = useCallback((reviewId: string) => {
    dispatch({ type: "MARK_HELPFUL", payload: reviewId });
  }, []);

  const deleteReview = useCallback(
    (reviewId: string) => {
      dispatch({ type: "DELETE_REVIEW", payload: reviewId });
      appDispatch(notificationAdded("info", "Review deleted"));
    },
    [notificationAdded],
  );

  const value = useMemo(
    () => ({
      ...state,
      getReviewsForProduct,
      getAverageRating,
      getReviewCount,
      addReview,
      markHelpful,
      deleteReview,
      hasUserReviewed,
    }),
    [
      state,
      getReviewsForProduct,
      getAverageRating,
      getReviewCount,
      addReview,
      markHelpful,
      deleteReview,
      hasUserReviewed,
    ],
  );

  return (
    <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewsContext);
  if (!context) {
    throw new Error("useReviews must be used within a ReviewsProvider");
  }
  return context;
}
