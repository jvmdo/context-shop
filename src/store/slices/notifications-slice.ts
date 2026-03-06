import { RootState } from "@/store";
import { AppStartListening } from "@/store/listener-middleware";
import { Notification } from "@/types";
import {
  createEntityAdapter,
  createSlice,
  PayloadAction,
} from "@reduxjs/toolkit";

const adapter = createEntityAdapter<Notification>({
  sortComparer: (a, b) => a.timestamp - b.timestamp,
});

const slice = createSlice({
  name: "notifications",
  initialState: adapter.getInitialState(),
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
        adapter.addOne(state, action.payload);
      },
    },
    notificationRemoved: (state, action: PayloadAction<Notification["id"]>) => {
      adapter.removeOne(state, action.payload);
    },
    notificationsCleared: (state) => {
      adapter.removeAll(state);
    },
  },
});

export default slice.reducer;

export const { notificationAdded, notificationRemoved, notificationsCleared } =
  slice.actions;

export const { selectAll: selectNotifications } = adapter.getSelectors(
  (state: RootState) => state.notifications,
);

export const notificationsListener = (startAppListening: AppStartListening) => {
  startAppListening({
    matcher: notificationAdded.match,
    effect: async (action, listenerApi) => {
      await listenerApi.delay(4000);
      listenerApi.dispatch(notificationRemoved(action.payload.id));
    },
  });
};
