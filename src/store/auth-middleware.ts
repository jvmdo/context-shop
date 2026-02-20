import { selectAuthUser } from "@/store/slices/auth-slice";
import { notificationAdded } from "@/store/slices/notifications-slice";
import { Middleware } from "@reduxjs/toolkit";

function requiredAuth(action: any) {
  const protectedActions = ["wishlist/"];

  return protectedActions.some((pa) => action.type?.startsWith(pa));
}

export const authGuardMiddleware: Middleware =
  (store) => (next) => (action) => {
    if (requiredAuth(action)) {
      const state = store.getState();
      const user = selectAuthUser(state);

      if (!user) {
        store.dispatch(notificationAdded("warning", "You must be logged in."));
        return; // Interrupts the flow, BLOCKS action
      }
    }

    return next(action);
  };
