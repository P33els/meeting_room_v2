import Link from "next/link";
import { getCurrentUser } from "@/app/actions/auth";
import { getRooms } from "@/app/actions/rooms";
import { getBookings, getPendingBookings } from "@/app/actions/bookings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import {
  LayoutGrid,
  CalendarDays,
  Clock,
  Users,
  ArrowRight,
  Plus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const rooms = await getRooms();
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayBookings = await getBookings({ date: todayStr });
  const pendingBookings = await getPendingBookings();
  const isAdmin = user?.profile?.role === "admin";
  const isManager = user?.profile?.role === "manager";

  const myPendingCount = pendingBookings.filter(
    (b: { user_id: string }) => b.user_id === user?.id
  ).length;
  const totalPendingCount = pendingBookings.length;

  const stats = [
    {
      label: "ห้องประชุมทั้งหมด",
      value: rooms.length,
      icon: LayoutGrid,
      color: "text-primary-light",
      bgColor: "bg-primary/10",
    },
    {
      label: "จองวันนี้",
      value: todayBookings.length,
      icon: CalendarDays,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "รออนุมัติ",
      value: isAdmin || isManager ? totalPendingCount : myPendingCount,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "ผู้ใช้ที่จองวันนี้",
      value: new Set(todayBookings.map((b: { user_id: string }) => b.user_id)).size,
      icon: Users,
      color: "text-accent-purple",
      bgColor: "bg-accent-purple/10",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">
            สวัสดี, {user?.profile?.full_name || "ผู้ใช้"} 👋
          </h1>
          <p className="text-ink-muted mt-1">
            {format(new Date(), "EEEE d MMMM yyyy", { locale: th })}
          </p>
        </div>
        <Link href="/rooms">
          <Button icon={<Plus className="h-4 w-4" />}>จองห้องประชุม</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} padding="md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs sm:text-sm text-ink-muted">{stat.label}</p>
                <p className="text-2xl sm:text-3xl font-medium text-ink mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions + Today's bookings */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's bookings */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-ink">การจองวันนี้</h2>
            <Link
              href="/calendar"
              className="text-sm text-primary-light hover:text-primary flex items-center gap-1"
            >
              ดูปฏิทิน
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {todayBookings.length === 0 ? (
            <Card padding="lg">
              <div className="text-center py-6">
                <CalendarDays className="h-10 w-10 text-ink-muted/40 mx-auto mb-3" />
                <p className="text-ink-muted">ไม่มีการจองวันนี้</p>
                <Link href="/rooms" className="mt-3 inline-block">
                  <Button variant="secondary" size="sm">
                    จองห้องประชุม
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="space-y-2">
              {todayBookings.slice(0, 6).map((booking: Record<string, unknown>) => (
                <Card key={booking.id as string} padding="sm" hover>
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 w-1 h-10 rounded-full bg-primary" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-ink truncate">
                          {booking.title as string}
                        </p>
                        <StatusBadge status={booking.status as string} />
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {(booking.room as { name: string })?.name} · {(booking.start_time as string)?.slice(0, 5)} - {(booking.end_time as string)?.slice(0, 5)} ·{" "}
                        {(booking.user as { full_name: string })?.full_name}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-ink">การดำเนินการ</h2>
          <div className="space-y-2">
            <Link href="/rooms" className="block">
              <Card hover padding="md">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Plus className="h-5 w-5 text-primary-light" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">จองห้องประชุม</p>
                    <p className="text-xs text-ink-muted">เลือกห้องและเวลา</p>
                  </div>
                </div>
              </Card>
            </Link>
            <Link href="/bookings" className="block">
              <Card hover padding="md">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success/10">
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">การจองของฉัน</p>
                    <p className="text-xs text-ink-muted">ดูและจัดการการจอง</p>
                  </div>
                </div>
              </Card>
            </Link>
            {(isAdmin || isManager) && (
              <Link href="/admin/approvals" className="block">
                <Card hover padding="md">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-warning/10">
                      <AlertCircle className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        รออนุมัติ
                        {totalPendingCount > 0 && (
                          <span className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-warning/20 text-warning rounded-full">
                            {totalPendingCount}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-muted">อนุมัติหรือปฏิเสธการจอง</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
