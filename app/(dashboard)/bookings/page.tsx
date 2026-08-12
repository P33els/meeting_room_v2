import { getMyBookings } from "@/app/actions/bookings";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Repeat,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { CancelBookingButton } from "./cancel-button";

export default async function BookingsPage() {
  const bookings = await getMyBookings();

  const upcoming = bookings.filter(
    (b: { booking_date: string; status: string }) =>
      new Date(b.booking_date) >= new Date(new Date().toDateString()) &&
      b.status !== "cancelled"
  );
  const past = bookings.filter(
    (b: { booking_date: string; status: string }) =>
      new Date(b.booking_date) < new Date(new Date().toDateString()) ||
      b.status === "cancelled"
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-ink">การจองของฉัน</h1>
          <p className="text-ink-muted mt-1">ดูและจัดการการจองห้องประชุม</p>
        </div>
        <Link href="/rooms">
          <Button icon={<Plus className="h-4 w-4" />}>จองใหม่</Button>
        </Link>
      </div>

      {/* Upcoming bookings */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-ink-muted uppercase tracking-wider">
          กำลังจะมาถึง ({upcoming.length})
        </h2>

        {upcoming.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-6">
              <CalendarDays className="h-10 w-10 text-ink-muted/30 mx-auto mb-3" />
              <p className="text-ink-muted">ยังไม่มีการจอง</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2">
            {upcoming.map((booking: Record<string, unknown>) => (
              <Card key={booking.id as string} padding="md">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  {/* Date badge */}
                  <div className="shrink-0 flex sm:flex-col items-center sm:items-center gap-2 sm:gap-0 sm:w-16 text-center">
                    <span className="text-xs text-primary-light font-medium uppercase">
                      {format(parseISO(booking.booking_date as string), "EEE", {
                        locale: th,
                      })}
                    </span>
                    <span className="text-2xl font-medium text-ink">
                      {format(parseISO(booking.booking_date as string), "d")}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {format(parseISO(booking.booking_date as string), "MMM", {
                        locale: th,
                      })}
                    </span>
                  </div>

                  <div className="w-px h-12 bg-hairline hidden sm:block" />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-ink">
                        {booking.title as string}
                      </p>
                      <StatusBadge status={booking.status as string} />
                      {(booking.is_recurring as boolean) && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-accent-purple">
                          <Repeat className="h-3 w-3" />
                          ซ้ำ
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-ink-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {(booking.start_time as string)?.slice(0, 5)} -{" "}
                        {(booking.end_time as string)?.slice(0, 5)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {(booking.room as { name: string })?.name}
                      </span>
                    </div>
                    {(booking.rejection_reason as string) && (
                      <p className="text-xs text-danger mt-1.5">
                        เหตุผล: {String(booking.rejection_reason)}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {(booking.status === "pending" ||
                    booking.status === "approved") && (
                    <CancelBookingButton bookingId={booking.id as string} />
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Past bookings */}
      {past.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-ink-muted uppercase tracking-wider">
            ผ่านไปแล้ว ({past.length})
          </h2>
          <div className="space-y-2 opacity-60">
            {past.slice(0, 10).map((booking: Record<string, unknown>) => (
              <Card key={booking.id as string} padding="sm">
                <div className="flex items-center gap-3">
                  <div className="shrink-0 text-center w-12">
                    <span className="text-sm font-medium text-ink-muted">
                      {format(parseISO(booking.booking_date as string), "d MMM", {
                        locale: th,
                      })}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-ink-muted truncate">
                        {booking.title as string}
                      </p>
                      <StatusBadge status={booking.status as string} />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
