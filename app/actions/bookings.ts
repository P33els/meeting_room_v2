"use server";

import { createClient } from "@/lib/supabase/server";
import {
  createBookingSchema,
  updateBookingStatusSchema,
} from "@/lib/validations/booking";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { revalidatePath } from "next/cache";
import { addWeeks, format } from "date-fns";

export type BookingActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
};

export async function createBooking(
  _prevState: BookingActionState,
  formData: FormData
): Promise<BookingActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "กรุณาเข้าสู่ระบบ" };

  const raw = {
    roomId: formData.get("roomId") as string,
    bookingDate: formData.get("bookingDate") as string,
    startTime: formData.get("startTime") as string,
    endTime: formData.get("endTime") as string,
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || "",
    isRecurring: formData.get("isRecurring") === "true",
    recurrencePattern: (formData.get("recurrencePattern") as string) || undefined,
    recurrenceEndDate: (formData.get("recurrenceEndDate") as string) || undefined,
    turnstileToken: formData.get("cf-turnstile-response") as string,
  };

  // Validate
  const result = createBookingSchema.safeParse(raw);
  if (!result.success) {
    return {
      error: "กรุณาตรวจสอบข้อมูล",
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Verify Turnstile
  const turnstileValid = await verifyTurnstileToken(result.data.turnstileToken);
  if (!turnstileValid) {
    return { error: "การยืนยันตัวตนล้มเหลว กรุณาลองใหม่" };
  }

  // Check for conflicts
  const { data: conflict } = await supabase.rpc("check_booking_conflict", {
    p_room_id: result.data.roomId,
    p_booking_date: result.data.bookingDate,
    p_start_time: result.data.startTime,
    p_end_time: result.data.endTime,
  });

  if (conflict) {
    return { error: "ช่วงเวลานี้มีการจองอยู่แล้ว กรุณาเลือกเวลาอื่น" };
  }

  if (result.data.isRecurring && result.data.recurrencePattern && result.data.recurrenceEndDate) {
    // Create recurring bookings
    return await createRecurringBookings(supabase, user.id, result.data);
  }

  // Create single booking
  const { error } = await supabase.from("bookings").insert({
    room_id: result.data.roomId,
    user_id: user.id,
    booking_date: result.data.bookingDate,
    start_time: result.data.startTime,
    end_time: result.data.endTime,
    title: result.data.title,
    description: result.data.description,
    status: "pending",
  });

  if (error) {
    return { error: `เกิดข้อผิดพลาด: ${error.message}` };
  }

  // Create notification for managers/admins
  await notifyApprovers(supabase, user.id, result.data.title);

  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/admin/approvals");
  return { success: true };
}

async function createRecurringBookings(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  data: {
    roomId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    title: string;
    description: string;
    recurrencePattern?: string;
    recurrenceEndDate?: string;
  }
): Promise<BookingActionState> {
  const weekInterval = data.recurrencePattern === "biweekly" ? 2 : 1;
  const endDate = new Date(data.recurrenceEndDate!);
  let currentDate = new Date(data.bookingDate);
  const bookings: Array<Record<string, unknown>> = [];

  // Create parent booking first
  const { data: parentBooking, error: parentError } = await supabase
    .from("bookings")
    .insert({
      room_id: data.roomId,
      user_id: userId,
      booking_date: data.bookingDate,
      start_time: data.startTime,
      end_time: data.endTime,
      title: data.title,
      description: data.description,
      status: "pending",
      is_recurring: true,
      recurrence_pattern: data.recurrencePattern,
      recurrence_end_date: data.recurrenceEndDate,
    })
    .select("id")
    .single();

  if (parentError || !parentBooking) {
    return { error: `เกิดข้อผิดพลาด: ${parentError?.message}` };
  }

  // Create child bookings
  currentDate = addWeeks(currentDate, weekInterval);
  while (currentDate <= endDate) {
    const dateStr = format(currentDate, "yyyy-MM-dd");

    // Check conflict for each date
    const { data: hasConflict } = await supabase.rpc("check_booking_conflict", {
      p_room_id: data.roomId,
      p_booking_date: dateStr,
      p_start_time: data.startTime,
      p_end_time: data.endTime,
    });

    if (!hasConflict) {
      bookings.push({
        room_id: data.roomId,
        user_id: userId,
        booking_date: dateStr,
        start_time: data.startTime,
        end_time: data.endTime,
        title: data.title,
        description: data.description,
        status: "pending",
        is_recurring: true,
        parent_booking_id: parentBooking.id,
      });
    }

    currentDate = addWeeks(currentDate, weekInterval);
  }

  if (bookings.length > 0) {
    const { error } = await supabase.from("bookings").insert(bookings);
    if (error) {
      return { error: `เกิดข้อผิดพลาดในการสร้าง recurring booking: ${error.message}` };
    }
  }

  await notifyApprovers(supabase, userId, data.title);

  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/admin/approvals");
  return { success: true };
}

async function notifyApprovers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  bookingTitle: string
) {
  // Get user name
  const { data: userProfile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .single();

  // Get all managers and admins
  const { data: approvers } = await supabase
    .from("profiles")
    .select("id")
    .in("role", ["admin", "manager"]);

  if (approvers && approvers.length > 0) {
    const notifications = approvers.map((approver) => ({
      user_id: approver.id,
      title: "การจองใหม่รออนุมัติ",
      message: `${userProfile?.full_name || "ผู้ใช้"} ขอจองห้องประชุม: ${bookingTitle}`,
      type: "booking_created" as const,
    }));

    await supabase.from("notifications").insert(notifications);
  }
}

export async function updateBookingStatus(
  _prevState: BookingActionState,
  formData: FormData
): Promise<BookingActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "กรุณาเข้าสู่ระบบ" };

  // Check role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const raw = {
    bookingId: formData.get("bookingId") as string,
    status: formData.get("status") as string,
    rejectionReason: (formData.get("rejectionReason") as string) || "",
  };

  const result = updateBookingStatusSchema.safeParse(raw);
  if (!result.success) {
    return {
      error: "ข้อมูลไม่ถูกต้อง",
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Only admin/manager can approve/reject
  if (
    (result.data.status === "approved" || result.data.status === "rejected") &&
    (!profile || !["admin", "manager"].includes(profile.role))
  ) {
    return { error: "คุณไม่มีสิทธิ์ดำเนินการนี้" };
  }

  // Get booking to notify owner
  const { data: booking } = await supabase
    .from("bookings")
    .select("user_id, title")
    .eq("id", result.data.bookingId)
    .single();

  // Only owner can cancel, or admin
  if (
    result.data.status === "cancelled" &&
    booking?.user_id !== user.id &&
    profile?.role !== "admin"
  ) {
    return { error: "คุณไม่มีสิทธิ์ยกเลิกการจองนี้" };
  }

  const updateData: Record<string, unknown> = {
    status: result.data.status,
  };

  if (result.data.status === "approved" || result.data.status === "rejected") {
    updateData.approved_by = user.id;
  }

  if (result.data.status === "rejected" && result.data.rejectionReason) {
    updateData.rejection_reason = result.data.rejectionReason;
  }

  const { error } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", result.data.bookingId);

  if (error) {
    return { error: `เกิดข้อผิดพลาด: ${error.message}` };
  }

  // Notify booking owner
  if (booking) {
    const statusMessages: Record<string, { title: string; type: string }> = {
      approved: { title: "การจองได้รับอนุมัติ", type: "booking_approved" },
      rejected: { title: "การจองถูกปฏิเสธ", type: "booking_rejected" },
      cancelled: { title: "การจองถูกยกเลิก", type: "booking_cancelled" },
    };

    const msg = statusMessages[result.data.status];
    if (msg && booking.user_id !== user.id) {
      await supabase.from("notifications").insert({
        user_id: booking.user_id,
        title: msg.title,
        message: `การจอง "${booking.title}" ${msg.title}${
          result.data.rejectionReason
            ? ` เหตุผล: ${result.data.rejectionReason}`
            : ""
        }`,
        type: msg.type,
        booking_id: result.data.bookingId,
      });
    }
  }

  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/admin/approvals");
  return { success: true };
}

export async function getBookings(filters?: {
  roomId?: string;
  date?: string;
  status?: string;
  userId?: string;
}) {
  const supabase = await createClient();

  let query = supabase
    .from("bookings")
    .select(
      `
      *,
      room:rooms(id, name, location, floor),
      user:profiles!bookings_user_id_fkey(id, full_name, avatar_url),
      approver:profiles!bookings_approved_by_fkey(id, full_name)
    `
    )
    .order("booking_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (filters?.roomId) query = query.eq("room_id", filters.roomId);
  if (filters?.date) query = query.eq("booking_date", filters.date);
  if (filters?.status) query = query.eq("status", filters.status);
  if (filters?.userId) query = query.eq("user_id", filters.userId);

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching bookings:", error);
    return [];
  }

  return data;
}

export async function getMyBookings() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  return getBookings({ userId: user.id });
}

export async function getPendingBookings() {
  return getBookings({ status: "pending" });
}

export async function getAvailableSlots(roomId: string, date: string) {
  const supabase = await createClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("start_time, end_time")
    .eq("room_id", roomId)
    .eq("booking_date", date)
    .in("status", ["pending", "approved"]);

  // Generate all slots from 07:00 to 20:30
  const allSlots: string[] = [];
  for (let h = 7; h <= 20; h++) {
    allSlots.push(`${h.toString().padStart(2, "0")}:00`);
    if (h < 20 || (h === 20 && true)) {
      allSlots.push(`${h.toString().padStart(2, "0")}:30`);
    }
  }

  // Mark booked slots
  const bookedSlots = new Set<string>();
  if (bookings) {
    for (const booking of bookings) {
      const [startH, startM] = booking.start_time.split(":").map(Number);
      const [endH, endM] = booking.end_time.split(":").map(Number);
      let current = startH * 60 + startM;
      const end = endH * 60 + endM;

      while (current < end) {
        const h = Math.floor(current / 60);
        const m = current % 60;
        bookedSlots.add(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`);
        current += 30;
      }
    }
  }

  return allSlots.map((slot) => ({
    time: slot,
    available: !bookedSlots.has(slot),
  }));
}

export async function getBookingsForCalendar(startDate: string, endDate: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("bookings")
    .select(
      `
      *,
      room:rooms(id, name, location),
      user:profiles!bookings_user_id_fkey(id, full_name, avatar_url)
    `
    )
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .in("status", ["pending", "approved"])
    .order("booking_date")
    .order("start_time");

  if (error) {
    console.error("Error fetching calendar bookings:", error);
    return [];
  }

  return data;
}
