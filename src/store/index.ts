import { listenerMiddleware } from "@/store/listener-middleware";
import authReducer from "@/store/slices/auth-slice";
import notificationsReducer from "@/store/slices/notifications-slice";
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    notifications: notificationsReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) => {
    return getDefaultMiddleware().prepend(listenerMiddleware.middleware);
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
