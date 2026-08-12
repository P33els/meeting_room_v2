import Link from "next/link";
import { getRooms } from "@/app/actions/rooms";
import { getCurrentUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Pencil,
  Users,
  MapPin,
  Building2,
} from "lucide-react";
import { DeleteRoomButton } from "./delete-button";

export const metadata = {
  title: "จัดการห้องประชุม",
};

export default async function AdminRoomsPage() {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") redirect("/dashboard");

  const rooms = await getRooms(false); // Include inactive

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-ink">จัดการห้องประชุม</h1>
          <p className="text-ink-muted mt-1">{rooms.length} ห้อง</p>
        </div>
        <Link href="/admin/rooms/new">
          <Button icon={<Plus className="h-4 w-4" />}>เพิ่มห้องใหม่</Button>
        </Link>
      </div>

      {rooms.length === 0 ? (
        <Card padding="lg">
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 text-ink-muted/20 mx-auto mb-4" />
            <p className="text-ink-muted text-lg">ยังไม่มีห้องประชุม</p>
            <Link href="/admin/rooms/new" className="mt-4 inline-block">
              <Button>เพิ่มห้องแรก</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          {rooms.map((room) => (
            <Card key={room.id} padding="md">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                {/* Room image */}
                <div className="shrink-0 w-16 h-16 rounded-lg bg-surface-2 overflow-hidden">
                  {room.image_url ? (
                    <img
                      src={room.image_url}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Building2 className="h-6 w-6 text-ink-muted/20" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-ink">{room.name}</h3>
                    {!room.is_active && (
                      <Badge variant="cancelled">ปิดใช้งาน</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {room.capacity} คน
                    </span>
                    {(room.location || room.floor) && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {[room.floor, room.location].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/admin/rooms/${room.id}/edit`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Pencil className="h-3.5 w-3.5" />}
                    >
                      แก้ไข
                    </Button>
                  </Link>
                  <DeleteRoomButton roomId={room.id} roomName={room.name} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
