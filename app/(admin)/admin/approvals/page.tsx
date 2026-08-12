import { getPendingBookings } from "@/app/actions/bookings";
import { getCurrentUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import {
  Clock,
  MapPin,
  User,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { ApprovalActions } from "./approval-actions";

export const metadata = {
  title: "อนุมัติการจอง",
};

export default async function ApprovalsPage() {
  const user = await getCurrentUser();
  if (!user || !["admin", "manager"].includes(user.profile.role)) {
    redirect("/dashboard");
  }

  const pendingBookings = await getPendingBookings();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-medium text-ink">อนุมัติการจอง</h1>
        <p className="text-ink-muted mt-1">
          {pendingBookings.length > 0
            ? `${pendingBookings.length} รายการรออนุมัติ`
            : "ไม่มีรายการรออนุมัติ"}
        </p>
      </div>

      {pendingBookings.length === 0 ? (
        <Card padding="lg">
          <div className="text-center py-12">
            <CheckCircle2 className="h-12 w-12 text-success/30 mx-auto mb-4" />
            <p className="text-ink-muted text-lg">ไม่มีรายการรออนุมัติ</p>
            <p className="text-ink-muted/60 text-sm mt-1">
              รายการใหม่จะปรากฏที่นี่
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {pendingBookings.map((booking: Record<string, unknown>) => (
            <Card key={booking.id as string} padding="md">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Booking details */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-medium text-ink">
                      {booking.title as string}
                    </h3>
                    <StatusBadge status="pending" />
                  </div>

                  {(booking.description as string) && (
                    <p className="text-sm text-ink-muted line-clamp-2">
                      {String(booking.description)}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-muted">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" />
                      {format(parseISO(booking.booking_date as string), "EEE d MMM yyyy", {
                        locale: th,
                      })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {(booking.start_time as string)?.slice(0, 5)} -{" "}
                      {(booking.end_time as string)?.slice(0, 5)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      {(booking.room as { name: string })?.name}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      {(booking.user as { full_name: string })?.full_name}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <ApprovalActions bookingId={booking.id as string} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
