"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createRoom, type RoomActionState } from "@/app/actions/rooms";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AMENITY_LABELS, type Amenity } from "@/lib/validations/room";
import { ArrowLeft, Save } from "lucide-react";
import toast from "react-hot-toast";

export default function NewRoomPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<RoomActionState, FormData>(
    createRoom,
    {}
  );

  useEffect(() => {
    if (state.success) {
      toast.success("สร้างห้องประชุมสำเร็จ!");
      router.push("/admin/rooms");
    }
  }, [state.success, router]);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        กลับ
      </button>

      <Card padding="lg">
        <CardTitle>เพิ่มห้องประชุมใหม่</CardTitle>

        <form action={formAction} className="space-y-5 mt-6">
          {state.error && (
            <div className="px-4 py-3 bg-danger/10 border border-danger/20 rounded-md text-sm text-danger">
              {state.error}
            </div>
          )}

          <Input
            name="name"
            label="ชื่อห้องประชุม"
            placeholder="เช่น ห้องสุนทรียภาพ"
            required
            error={state.fieldErrors?.name?.[0]}
          />

          <Textarea
            name="description"
            label="คำอธิบาย"
            placeholder="รายละเอียดเกี่ยวกับห้อง..."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              name="capacity"
              type="number"
              label="ความจุ (คน)"
              placeholder="10"
              required
              min={1}
              error={state.fieldErrors?.capacity?.[0]}
            />
            <Input
              name="floor"
              label="ชั้น"
              placeholder="เช่น ชั้น 5"
              error={state.fieldErrors?.floor?.[0]}
            />
          </div>

          <Input
            name="location"
            label="สถานที่ / อาคาร"
            placeholder="เช่น อาคาร A ปีกตะวันออก"
            error={state.fieldErrors?.location?.[0]}
          />

          <Input
            name="imageUrl"
            label="URL รูปภาพ"
            placeholder="https://..."
            error={state.fieldErrors?.imageUrl?.[0]}
          />

          {/* Amenities */}
          <div>
            <label className="text-sm font-medium text-ink mb-2 block">
              สิ่งอำนวยความสะดวก
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(AMENITY_LABELS) as [Amenity, string][]).map(
                ([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 px-3 py-2 bg-surface-2 rounded-md cursor-pointer hover:bg-surface-1 transition-colors"
                  >
                    <input
                      type="checkbox"
                      name="amenities"
                      value={key}
                      className="h-4 w-4 rounded border-hairline bg-surface-1 text-primary focus:ring-primary/30"
                    />
                    <span className="text-sm text-ink">{label}</span>
                  </label>
                )
              )}
            </div>
          </div>

          {/* Active toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked
              className="h-4 w-4 rounded border-hairline bg-surface-1 text-primary focus:ring-primary/30"
            />
            <span className="text-sm text-ink">เปิดใช้งาน</span>
          </label>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.back()}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              isLoading={isPending}
              icon={<Save className="h-4 w-4" />}
            >
              สร้างห้อง
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
