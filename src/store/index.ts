import { authGuardMiddleware } from "@/store/auth-middleware";
import { listenerMiddleware } from "@/store/listener-middleware";
import authReducer from "@/store/slices/auth-slice";
import cartReducer from "@/store/slices/cart-slice";
import checkoutReducer from "@/store/slices/checkout-slice";
import comparisonReducer from "@/store/slices/comparison-slice";
import notificationsReducer from "@/store/slices/notifications-slice";
import productsReducer from "@/store/slices/products-slice";
import recentlyViewedReducer from "@/store/slices/recently-viewed-slice";
import reviewsReducer from "@/store/slices/reviews-slice";
import wishlistReducer from "@/store/slices/wishlist-slice";
import { configureStore } from "@reduxjs/toolkit";

export const makeStore = () => {
  return configureStore({
    reducer: {
      notifications: notificationsReducer,
      auth: authReducer,
      products: productsReducer,
      cart: cartReducer,
      wishlist: wishlistReducer,
      comparison: comparisonReducer,
      recentlyViewed: recentlyViewedReducer,
      checkout: checkoutReducer,
      reviews: reviewsReducer,
    },
    middleware: (getDefaultMiddleware) => {
      return getDefaultMiddleware()
        .prepend(authGuardMiddleware)
        .concat(listenerMiddleware.middleware);
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
