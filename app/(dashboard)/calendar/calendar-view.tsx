"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
} from "date-fns";
import { th } from "date-fns/locale";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

interface CalendarViewProps {
  initialBookings: Array<Record<string, unknown>>;
  rooms: Array<{ id: string; name: string }>;
}

const HOURS = Array.from({ length: 14 }, (_, i) => 7 + i); // 07:00 - 20:00

export function CalendarView({ initialBookings, rooms }: CalendarViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState<string>("all");

  const currentWeekStart = useMemo(() => {
    const base = startOfWeek(new Date(), { weekStartsOn: 1 });
    return weekOffset > 0 ? addWeeks(base, weekOffset) : subWeeks(base, Math.abs(weekOffset));
  }, [weekOffset]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

  const filteredBookings = useMemo(() => {
    let filtered = initialBookings;
    if (selectedRoom !== "all") {
      filtered = filtered.filter(
        (b) => (b.room as { id: string })?.id === selectedRoom
      );
    }
    return filtered;
  }, [initialBookings, selectedRoom]);

  const getBookingsForDay = (day: Date) => {
    return filteredBookings.filter((b) =>
      isSameDay(new Date(b.booking_date as string), day)
    );
  };

  const getBookingPosition = (booking: Record<string, unknown>) => {
    const [startH, startM] = (booking.start_time as string).split(":").map(Number);
    const [endH, endM] = (booking.end_time as string).split(":").map(Number);
    const top = ((startH - 7) * 60 + startM) * (48 / 60); // 48px per hour
    const height = ((endH - startH) * 60 + (endM - startM)) * (48 / 60);
    return { top, height: Math.max(height, 20) };
  };

  const statusColors: Record<string, string> = {
    approved: "bg-primary/80 border-primary",
    pending: "bg-warning/20 border-warning/50",
    rejected: "bg-danger/20 border-danger/50 opacity-50",
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setWeekOffset((w) => w - 1)}
            icon={<ChevronLeft className="h-4 w-4" />}
          >
            ก่อน
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setWeekOffset(0)}
          >
            วันนี้
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setWeekOffset((w) => w + 1)}
            icon={<ChevronRight className="h-4 w-4" />}
          >
            ถัดไป
          </Button>
          <span className="text-sm text-ink-muted ml-2">
            {format(currentWeekStart, "d MMM", { locale: th })} —{" "}
            {format(addDays(currentWeekStart, 6), "d MMM yyyy", { locale: th })}
          </span>
        </div>

        {/* Room filter */}
        <select
          value={selectedRoom}
          onChange={(e) => setSelectedRoom(e.target.value)}
          className="h-9 px-3 text-sm bg-surface-1 border border-hairline rounded-md text-ink"
        >
          <option value="all">ทุกห้อง</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </div>

      {/* Calendar grid */}
      <Card padding="none" className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-hairline">
            <div className="p-2" />
            {weekDays.map((day) => (
              <div
                key={day.toISOString()}
                className={`p-3 text-center border-l border-hairline ${
                  isToday(day) ? "bg-primary/5" : ""
                }`}
              >
                <p className="text-xs text-ink-muted">
                  {format(day, "EEE", { locale: th })}
                </p>
                <p
                  className={`text-lg font-medium mt-0.5 ${
                    isToday(day) ? "text-primary-light" : "text-ink"
                  }`}
                >
                  {format(day, "d")}
                </p>
              </div>
            ))}
          </div>

          {/* Time grid */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] relative">
            {/* Time labels */}
            <div>
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="h-12 flex items-start justify-end pr-2 -mt-2"
                >
                  <span className="text-[11px] text-ink-muted">
                    {hour.toString().padStart(2, "0")}:00
                  </span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {weekDays.map((day) => {
              const dayBookings = getBookingsForDay(day);

              return (
                <div
                  key={day.toISOString()}
                  className={`relative border-l border-hairline ${
                    isToday(day) ? "bg-primary/[0.02]" : ""
                  }`}
                >
                  {/* Hour lines */}
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="h-12 border-b border-hairline/50"
                    />
                  ))}

                  {/* Bookings */}
                  {dayBookings.map((booking) => {
                    const { top, height } = getBookingPosition(booking);
                    const colorClass =
                      statusColors[booking.status as string] ||
                      "bg-surface-2 border-hairline";

                    return (
                      <div
                        key={booking.id as string}
                        className={`
                          absolute left-0.5 right-0.5 rounded-md border px-1.5 py-0.5
                          overflow-hidden cursor-pointer hover:opacity-90 transition-opacity
                          ${colorClass}
                        `}
                        style={{
                          top: `${top}px`,
                          height: `${height}px`,
                        }}
                        title={`${booking.title} (${(booking.start_time as string)?.slice(0, 5)}-${(booking.end_time as string)?.slice(0, 5)})`}
                      >
                        <p className="text-[11px] font-medium text-ink truncate">
                          {booking.title as string}
                        </p>
                        {height > 30 && (
                          <p className="text-[10px] text-ink-muted truncate">
                            {(booking.room as { name: string })?.name}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary/80 border border-primary" />
          อนุมัติแล้ว
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-warning/20 border border-warning/50" />
          รออนุมัติ
        </span>
      </div>
    </div>
  );
}
