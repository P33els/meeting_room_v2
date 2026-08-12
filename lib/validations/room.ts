import { z } from "zod";

const AMENITIES = [
  "projector",
  "whiteboard",
  "video_conference",
  "audio_system",
  "tv_screen",
  "air_conditioning",
  "wifi",
  "phone",
  "water_dispenser",
  "coffee_machine",
] as const;

export const createRoomSchema = z.object({
  name: z
    .string()
    .min(1, "กรุณากรอกชื่อห้องประชุม")
    .max(100, "ชื่อห้องต้องไม่เกิน 100 ตัวอักษร")
    .trim(),
  description: z
    .string()
    .max(500, "คำอธิบายต้องไม่เกิน 500 ตัวอักษร")
    .optional()
    .default(""),
  capacity: z
    .number()
    .int("ความจุต้องเป็นจำนวนเต็ม")
    .min(1, "ความจุต้องมีอย่างน้อย 1 คน")
    .max(200, "ความจุต้องไม่เกิน 200 คน"),
  location: z
    .string()
    .max(200, "สถานที่ต้องไม่เกิน 200 ตัวอักษร")
    .optional()
    .default(""),
  floor: z
    .string()
    .max(50, "ชั้นต้องไม่เกิน 50 ตัวอักษร")
    .optional()
    .default(""),
  amenities: z.array(z.enum(AMENITIES)).optional().default([]),
  imageUrl: z
    .string()
    .url("กรุณากรอก URL ที่ถูกต้อง")
    .optional()
    .or(z.literal(""))
    .default(""),
  isActive: z.boolean().optional().default(true),
});

export const updateRoomSchema = createRoomSchema.partial();

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type Amenity = (typeof AMENITIES)[number];

export const AMENITY_LABELS: Record<Amenity, string> = {
  projector: "โปรเจคเตอร์",
  whiteboard: "ไวท์บอร์ด",
  video_conference: "Video Conference",
  audio_system: "ระบบเสียง",
  tv_screen: "จอ TV",
  air_conditioning: "เครื่องปรับอากาศ",
  wifi: "Wi-Fi",
  phone: "โทรศัพท์",
  water_dispenser: "ตู้น้ำดื่ม",
  coffee_machine: "เครื่องชงกาแฟ",
};
