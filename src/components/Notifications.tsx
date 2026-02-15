"use client";

import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  notificationRemoved,
  selectNotifications,
} from "@/store/slices/notifications-slice";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const styles = {
  success: "bg-success text-success-foreground",
  error: "bg-destructive text-destructive-foreground",
  info: "bg-primary text-primary-foreground",
  warning: "bg-amber-500 text-foreground",
};

export function Notifications() {
  const notifications = useAppSelector(selectNotifications);
  const dispatch = useAppDispatch();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-999 flex flex-col gap-2 max-w-sm w-full">
      {notifications.map((notification) => {
        const Icon = icons[notification.type];
        return (
          <div
            key={notification.id}
            className={`${styles[notification.type]} rounded-lg p-4 shadow-lg flex items-start gap-3 animate-in slide-in-from-right-5 fade-in duration-300`}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="flex-1 text-sm font-medium">{notification.message}</p>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mr-2 -mt-1 hover:bg-white/20"
              onClick={() => dispatch(notificationRemoved(notification.id))}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
