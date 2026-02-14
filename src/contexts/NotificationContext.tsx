"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { Notification } from "@/types";

interface NotificationState {
  notifications: Notification[];
}

type NotificationAction =
  | { type: "ADD"; payload: Notification }
  | { type: "REMOVE"; payload: string }
  | { type: "CLEAR_ALL" };

const notificationReducer = (
  state: NotificationState,
  action: NotificationAction
): NotificationState => {
  switch (action.type) {
    case "ADD": {
      const updated = [...state.notifications, action.payload].slice(-5);
      return { ...state, notifications: updated };
    }
    case "REMOVE":
      return {
        ...state,
        notifications: state.notifications.filter(
          (n) => n.id !== action.payload
        ),
      };
    case "CLEAR_ALL":
      return { ...state, notifications: [] };
    default:
      return state;
  }
};

const initialState: NotificationState = {
  notifications: [],
};

interface NotificationContextType extends NotificationState {
  addNotification: (type: Notification["type"], message: string) => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const addNotification = useCallback(
    (type: Notification["type"], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const notification: Notification = {
        id,
        type,
        message,
        timestamp: Date.now(),
      };

      dispatch({ type: "ADD", payload: notification });

      const timer = setTimeout(() => {
        dispatch({ type: "REMOVE", payload: id });
        timersRef.current.delete(id);
      }, 4000);

      timersRef.current.set(id, timer);
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: "REMOVE", payload: id });
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const clearAllNotifications = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    dispatch({ type: "CLEAR_ALL" });
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        ...state,
        addNotification,
        removeNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
}
