"use client";

import { useActionState, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBooking, getAvailableSlots, type BookingActionState } from "@/app/actions/bookings";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { CalendarPicker } from "@/components/ui/calendar";
import { TimeSlotPicker } from "@/components/ui/time-slot-picker";
import { Turnstile } from "@/components/ui/turnstile";
import {
  Users,
  MapPin,
  CalendarDays,
  Clock,
  ArrowLeft,
  Send,
  Repeat,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

interface BookingFormProps {
  room: {
    id: string;
    name: string;
    capacity: number;
    location: string;
    floor: string;
    description: string;
    amenities: string[];
    image_url: string;
  };
}

export function BookingForm({ room }: BookingFormProps) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [slots, setSlots] = useState<Array<{ time: string; available: boolean }>>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [state, formAction, isPending] = useActionState<BookingActionState, FormData>(
    createBooking,
    {}
  );

  // Fetch available slots when date changes
  useEffect(() => {
    if (selectedDate) {
      setSlotsLoading(true);
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      getAvailableSlots(room.id, dateStr)
        .then(setSlots)
        .finally(() => setSlotsLoading(false));
    }
  }, [selectedDate, room.id]);

  // Handle successful booking
  useEffect(() => {
    if (state.success) {
      toast.success("จองห้องประชุมสำเร็จ! รอการอนุมัติ");
      router.push("/bookings");
    }
  }, [state.success, router]);

  const handleSlotSelection = useCallback((start: string, end: string) => {
    setStartTime(start);
    setEndTime(end);
  }, []);

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* Room info sidebar */}
      <div className="lg:col-span-2 space-y-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับ
        </button>

        <Card padding="none" className="overflow-hidden">
          {room.image_url ? (
            <div className="aspect-video bg-surface-2">
              <img
                src={room.image_url}
                alt={room.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-video bg-surface-2 flex items-center justify-center">
              <CalendarDays className="h-16 w-16 text-ink-muted/15" />
            </div>
          )}
          <div className="p-5 space-y-3">
            <h1 className="text-xl font-medium text-ink">{room.name}</h1>
            {room.description && (
              <p className="text-sm text-ink-muted">{room.description}</p>
            )}
            <div className="flex flex-wrap gap-3 text-sm text-ink-muted">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {room.capacity} คน
              </span>
              {(room.location || room.floor) && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {[room.floor, room.location].filter(Boolean).join(" · ")}
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Booking form */}
      <div className="lg:col-span-3 space-y-4">
        <Card padding="lg">
          <CardTitle>จองห้องประชุม</CardTitle>

          <form action={formAction} className="space-y-6 mt-4">
            <input type="hidden" name="roomId" value={room.id} />
            <input
              type="hidden"
              name="bookingDate"
              value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
            />
            <input type="hidden" name="startTime" value={startTime} />
            <input type="hidden" name="endTime" value={endTime} />
            <input type="hidden" name="isRecurring" value={String(isRecurring)} />
            <input type="hidden" name="cf-turnstile-response" value={turnstileToken} />

            {state.error && (
              <div className="px-4 py-3 bg-danger/10 border border-danger/20 rounded-md text-sm text-danger">
                {state.error}
              </div>
            )}

            {/* Title */}
            <Input
              name="title"
              label="หัวข้อการประชุม"
              placeholder="เช่น ประชุมทีม, Review Sprint"
              required
              error={state.fieldErrors?.title?.[0]}
            />

            {/* Description */}
            <Textarea
              name="description"
              label="รายละเอียด (ไม่บังคับ)"
              placeholder="รายละเอียดเพิ่มเติม..."
            />

            {/* Date picker */}
            <div>
              <label className="text-sm font-medium text-ink mb-2 flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-ink-muted" />
                เลือกวันที่
              </label>
              <Card padding="sm" className="inline-block">
                <CalendarPicker
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disablePast
                />
              </Card>
              {state.fieldErrors?.bookingDate && (
                <p className="text-xs text-danger mt-1">
                  {state.fieldErrors.bookingDate[0]}
                </p>
              )}
            </div>

            {/* Time slot picker */}
            <div>
              <label className="text-sm font-medium text-ink mb-2 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-ink-muted" />
                เลือกเวลา
              </label>
              {slotsLoading ? (
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-9 rounded-md shimmer" />
                  ))}
                </div>
              ) : (
                <TimeSlotPicker
                  slots={slots}
                  onSelectionChange={handleSlotSelection}
                />
              )}
              {state.fieldErrors?.startTime && (
                <p className="text-xs text-danger mt-1">
                  {state.fieldErrors.startTime[0]}
                </p>
              )}
              {state.fieldErrors?.endTime && (
                <p className="text-xs text-danger mt-1">
                  {state.fieldErrors.endTime[0]}
                </p>
              )}
            </div>

            {/* Recurring toggle */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="h-4 w-4 rounded border-hairline bg-surface-1 text-primary focus:ring-primary/30"
                />
                <span className="flex items-center gap-1.5 text-sm text-ink">
                  <Repeat className="h-4 w-4 text-ink-muted" />
                  จองซ้ำ (Recurring)
                </span>
              </label>

              {isRecurring && (
                <div className="pl-6 space-y-3 animate-fade-in">
                  <Select
                    name="recurrencePattern"
                    label="รูปแบบ"
                    options={[
                      { value: "weekly", label: "ทุกสัปดาห์" },
                      { value: "biweekly", label: "ทุก 2 สัปดาห์" },
                    ]}
                    error={state.fieldErrors?.recurrencePattern?.[0]}
                  />
                  <Input
                    name="recurrenceEndDate"
                    type="date"
                    label="สิ้นสุดวันที่"
                    error={state.fieldErrors?.recurrenceEndDate?.[0]}
                  />
                </div>
              )}
            </div>

            {/* Turnstile */}
            <Turnstile
              onVerify={(token) => setTurnstileToken(token)}
              className="flex justify-center"
            />

            {/* Submit */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isPending}
              disabled={!startTime || !endTime}
              icon={<Send className="h-4 w-4" />}
            >
              ส่งคำขอจอง
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
