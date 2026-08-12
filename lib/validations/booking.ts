import { z } from "zod";

// Validate that time is aligned to 30-minute slots
const timeSlotSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):(00|30)$/, "เวลาต้องเป็น slot 30 นาที (เช่น 09:00, 09:30)");

export const createBookingSchema = z
  .object({
    roomId: z.string().uuid("กรุณาเลือกห้องประชุม"),
    bookingDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "กรุณาเลือกวันที่ถูกต้อง")
      .refine((date) => {
        const bookingDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return bookingDate >= today;
      }, "ไม่สามารถจองย้อนหลังได้"),
    startTime: timeSlotSchema,
    endTime: timeSlotSchema,
    title: z
      .string()
      .min(1, "กรุณากรอกหัวข้อการประชุม")
      .max(200, "หัวข้อต้องไม่เกิน 200 ตัวอักษร")
      .trim(),
    description: z
      .string()
      .max(1000, "รายละเอียดต้องไม่เกิน 1000 ตัวอักษร")
      .optional()
      .default(""),
    isRecurring: z.boolean().optional().default(false),
    recurrencePattern: z.enum(["weekly", "biweekly"]).optional(),
    recurrenceEndDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "กรุณาเลือกวันที่สิ้นสุดที่ถูกต้อง")
      .optional(),
    turnstileToken: z.string().min(1, "กรุณายืนยันว่าคุณไม่ใช่บอท"),
  })
  .refine(
    (data) => {
      const [startH, startM] = data.startTime.split(":").map(Number);
      const [endH, endM] = data.endTime.split(":").map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return endMinutes > startMinutes;
    },
    {
      message: "เวลาสิ้นสุดต้องมาหลังเวลาเริ่มต้น",
      path: ["endTime"],
    }
  )
  .refine(
    (data) => {
      if (data.isRecurring) {
        return !!data.recurrencePattern;
      }
      return true;
    },
    {
      message: "กรุณาเลือกรูปแบบการจองซ้ำ",
      path: ["recurrencePattern"],
    }
  )
  .refine(
    (data) => {
      if (data.isRecurring) {
        return !!data.recurrenceEndDate;
      }
      return true;
    },
    {
      message: "กรุณาเลือกวันที่สิ้นสุดการจองซ้ำ",
      path: ["recurrenceEndDate"],
    }
  );

export const updateBookingStatusSchema = z.object({
  bookingId: z.string().uuid("Booking ID ไม่ถูกต้อง"),
  status: z.enum(["approved", "rejected", "cancelled"]),
  rejectionReason: z
    .string()
    .max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร")
    .optional()
    .default(""),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

// Time slot generation helper
export const TIME_SLOTS = Array.from({ length: 28 }, (_, i) => {
  // Generate slots from 07:00 to 20:30 (28 slots)
  const totalMinutes = 7 * 60 + i * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
});
