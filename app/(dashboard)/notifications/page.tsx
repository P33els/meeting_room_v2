import { getNotifications, markAllAsRead } from "@/app/actions/notifications";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "./notification-item";
import { Bell, CheckCheck } from "lucide-react";

export const metadata = {
  title: "การแจ้งเตือน",
};

export default async function NotificationsPage() {
  const notifications = await getNotifications();
  const unreadCount = notifications.filter((n: { is_read: boolean }) => !n.is_read).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-ink">การแจ้งเตือน</h1>
          <p className="text-ink-muted mt-1">
            {unreadCount > 0
              ? `${unreadCount} รายการที่ยังไม่ได้อ่าน`
              : "ไม่มีการแจ้งเตือนใหม่"}
          </p>
        </div>
        {unreadCount > 0 && (
          <form action={markAllAsRead}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              icon={<CheckCheck className="h-4 w-4" />}
            >
              อ่านทั้งหมด
            </Button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card padding="lg">
          <div className="text-center py-12">
            <Bell className="h-12 w-12 text-ink-muted/20 mx-auto mb-4" />
            <p className="text-ink-muted">ยังไม่มีการแจ้งเตือน</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-1.5">
          {notifications.map((notification: Record<string, unknown>) => (
            <NotificationItem
              key={notification.id as string}
              notification={notification}
            />
          ))}
        </div>
      )}
    </div>
  );
}
