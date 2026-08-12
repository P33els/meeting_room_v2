"use client";

import { markAsRead } from "@/app/actions/notifications";
import { Card } from "@/components/ui/card";
import {
  CalendarCheck,
  CalendarX2,
  CalendarClock,
  Bell,
  Ban,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { th } from "date-fns/locale";

const TYPE_CONFIG: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  booking_created: { icon: CalendarClock, color: "text-primary-light bg-primary/10" },
  booking_approved: { icon: CalendarCheck, color: "text-success bg-success/10" },
  booking_rejected: { icon: CalendarX2, color: "text-danger bg-danger/10" },
  booking_cancelled: { icon: Ban, color: "text-ink-muted bg-ink-muted/10" },
  booking_reminder: { icon: Bell, color: "text-warning bg-warning/10" },
};

export function NotificationItem({
  notification,
}: {
  notification: Record<string, unknown>;
}) {
  const config = TYPE_CONFIG[notification.type as string] || {
    icon: Bell,
    color: "text-ink-muted bg-surface-2",
  };
  const Icon = config.icon;
  const isUnread = !(notification.is_read as boolean);

  const handleClick = async () => {
    if (isUnread) {
      await markAsRead(notification.id as string);
    }
  };

  return (
    <Card
      padding="md"
      hover
      className={`${isUnread ? "border-primary/20" : "opacity-70"}`}
      onClick={handleClick}
    >
      <div className="flex gap-3">
        <div className={`shrink-0 p-2 rounded-lg ${config.color}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-sm ${
                isUnread ? "font-medium text-ink" : "text-ink-muted"
              }`}
            >
              {notification.title as string}
            </p>
            {isUnread && (
              <span className="shrink-0 h-2 w-2 rounded-full bg-primary mt-1.5" />
            )}
          </div>
          <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
            {notification.message as string}
          </p>
          <p className="text-[11px] text-ink-muted/60 mt-1.5">
            {formatDistanceToNow(new Date(notification.created_at as string), {
              addSuffix: true,
              locale: th,
            })}
          </p>
        </div>
      </div>
    </Card>
  );
}
