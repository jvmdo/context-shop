import { AppDispatch, RootState } from "@/store";
import { cartListener } from "@/store/slices/cart-slice";
import { checkoutListener } from "@/store/slices/checkout-slice";
import { comparisonListener } from "@/store/slices/comparison-slice";
import { notificationsListener } from "@/store/slices/notifications-slice";
import { reviewsListener } from "@/store/slices/reviews-slice";
import { wishlistListener } from "@/store/slices/wishlist-slice";
import { createListenerMiddleware } from "@reduxjs/toolkit";

export const listenerMiddleware = createListenerMiddleware();

export const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>();

export type AppStartListening = typeof startAppListening;

// Invoke listeners for reactive logic
notificationsListener(startAppListening);
cartListener(startAppListening);
wishlistListener(startAppListening);
comparisonListener(startAppListening);
reviewsListener(startAppListening);
checkoutListener(startAppListening);
