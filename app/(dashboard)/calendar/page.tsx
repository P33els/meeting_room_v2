import { getBookingsForCalendar } from "@/app/actions/bookings";
import { getRooms } from "@/app/actions/rooms";
import { format, startOfWeek, endOfWeek, addDays } from "date-fns";
import { th } from "date-fns/locale";
import { CalendarView } from "./calendar-view";

export const metadata = {
  title: "ปฏิทิน",
};

export default async function CalendarPage() {
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const bookings = await getBookingsForCalendar(
    format(weekStart, "yyyy-MM-dd"),
    format(addDays(weekEnd, 7), "yyyy-MM-dd") // Get extra week for buffer
  );

  const rooms = await getRooms(true);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-medium text-ink">ปฏิทิน</h1>
        <p className="text-ink-muted mt-1">ดูตารางการจองห้องประชุมทั้งหมด</p>
      </div>

      <CalendarView initialBookings={bookings} rooms={rooms} />
    </div>
  );
}
