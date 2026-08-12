"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { createRoomSchema, updateRoomSchema, type CreateRoomInput } from "@/lib/validations/room";
import { revalidatePath } from "next/cache";

export type RoomActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    throw new Error("Forbidden: Admin access required");
  }

  return { user, supabase };
}

export async function createRoom(
  _prevState: RoomActionState,
  formData: FormData
): Promise<RoomActionState> {
  try {
    const { supabase } = await requireAdmin();

    const raw = {
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || "",
      capacity: Number(formData.get("capacity")),
      location: (formData.get("location") as string) || "",
      floor: (formData.get("floor") as string) || "",
      amenities: formData.getAll("amenities") as string[],
      imageUrl: (formData.get("imageUrl") as string) || "",
      isActive: formData.get("isActive") === "true",
    };

    const result = createRoomSchema.safeParse(raw);
    if (!result.success) {
      return {
        error: "กรุณาตรวจสอบข้อมูล",
        fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { error } = await supabase.from("rooms").insert({
      name: result.data.name,
      description: result.data.description,
      capacity: result.data.capacity,
      location: result.data.location,
      floor: result.data.floor,
      amenities: result.data.amenities,
      image_url: result.data.imageUrl,
      is_active: result.data.isActive,
    });

    if (error) {
      return { error: `เกิดข้อผิดพลาด: ${error.message}` };
    }

    revalidatePath("/admin/rooms");
    revalidatePath("/rooms");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function updateRoom(
  roomId: string,
  _prevState: RoomActionState,
  formData: FormData
): Promise<RoomActionState> {
  try {
    const { supabase } = await requireAdmin();

    const raw = {
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || "",
      capacity: Number(formData.get("capacity")),
      location: (formData.get("location") as string) || "",
      floor: (formData.get("floor") as string) || "",
      amenities: formData.getAll("amenities") as string[],
      imageUrl: (formData.get("imageUrl") as string) || "",
      isActive: formData.get("isActive") === "true",
    };

    const result = updateRoomSchema.safeParse(raw);
    if (!result.success) {
      return {
        error: "กรุณาตรวจสอบข้อมูล",
        fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { error } = await supabase
      .from("rooms")
      .update({
        name: result.data.name,
        description: result.data.description,
        capacity: result.data.capacity,
        location: result.data.location,
        floor: result.data.floor,
        amenities: result.data.amenities,
        image_url: result.data.imageUrl,
        is_active: result.data.isActive,
      })
      .eq("id", roomId);

    if (error) {
      return { error: `เกิดข้อผิดพลาด: ${error.message}` };
    }

    revalidatePath("/admin/rooms");
    revalidatePath("/rooms");
    revalidatePath(`/rooms/${roomId}`);
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function deleteRoom(roomId: string): Promise<RoomActionState> {
  try {
    const { supabase } = await requireAdmin();

    const { error } = await supabase.from("rooms").delete().eq("id", roomId);

    if (error) {
      return { error: `เกิดข้อผิดพลาด: ${error.message}` };
    }

    revalidatePath("/admin/rooms");
    revalidatePath("/rooms");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function getRooms(activeOnly = true) {
  const supabase = await createClient();

  let query = supabase.from("rooms").select("*").order("name");

  if (activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching rooms:", error);
    return [];
  }

  return data;
}

export async function getRoomById(roomId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (error) {
    console.error("Error fetching room:", error);
    return null;
  }

  return data;
}
