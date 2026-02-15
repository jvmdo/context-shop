import { AppStartListening } from "@/store/listener-middleware";
import { Notification } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface NotificationsState {
  notifications: Notification[];
}

const initialState: NotificationsState = {
  notifications: [],
};

const slice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    notificationAdded: {
      prepare: (type: Notification["type"], message: string) => ({
        payload: {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          type,
          message,
          timestamp: Date.now(),
        },
      }),
      reducer: (state, action: PayloadAction<Notification>) => {
        state.notifications.push(action.payload);
      },
    },
    notificationRemoved: (state, action) => {
      const index = state.notifications.findIndex(
        (n) => n.id === action.payload,
      );

      if (index !== -1) {
        state.notifications.splice(index, 1);
      }
    },
    notificationsCleared: (state) => {
      state.notifications = [];
    },
  },
  selectors: {
    selectNotifications: (state) => {
      return state.notifications;
    },
  },
});

export default slice.reducer;

export const { notificationAdded, notificationRemoved, notificationsCleared } =
  slice.actions;

export const { selectNotifications } = slice.selectors;

export const notificationsListener = (startAppListening: AppStartListening) => {
  startAppListening({
    matcher: notificationAdded.match,
    effect: async (action, listenerApi) => {
      await listenerApi.delay(4000);
      listenerApi.dispatch(notificationRemoved(action.payload.id));
    },
  });
};
