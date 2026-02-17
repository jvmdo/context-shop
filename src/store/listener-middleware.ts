import { AppDispatch, RootState } from "@/store";
import { cartListener } from "@/store/slices/cart-slice";
import { notificationsListener } from "@/store/slices/notifications-slice";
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
