import Link from "next/link";
import { getRooms } from "@/app/actions/rooms";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AMENITY_LABELS, type Amenity } from "@/lib/validations/room";
import {
  Users,
  MapPin,
  Building2,
  Wifi,
  Tv,
  Projector,
  Phone,
  Coffee,
  Wind,
  Mic2,
  PenTool,
  Droplets,
} from "lucide-react";

const AMENITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  projector: Projector,
  whiteboard: PenTool,
  video_conference: Tv,
  audio_system: Mic2,
  tv_screen: Tv,
  air_conditioning: Wind,
  wifi: Wifi,
  phone: Phone,
  water_dispenser: Droplets,
  coffee_machine: Coffee,
};

export default async function RoomsPage() {
  const rooms = await getRooms(true);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-medium text-ink">ห้องประชุม</h1>
        <p className="text-ink-muted mt-1">เลือกห้องประชุมที่ต้องการจอง</p>
      </div>

      {rooms.length === 0 ? (
        <Card padding="lg">
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 text-ink-muted/30 mx-auto mb-4" />
            <p className="text-ink-muted text-lg">ยังไม่มีห้องประชุม</p>
            <p className="text-ink-muted/60 text-sm mt-1">
              กรุณาติดต่อ Admin เพื่อเพิ่มห้องประชุม
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <Link key={room.id} href={`/rooms/${room.id}`}>
              <Card hover padding="none" className="overflow-hidden h-full">
                {/* Room image */}
                <div className="aspect-video bg-surface-2 relative overflow-hidden">
                  {room.image_url ? (
                    <img
                      src={room.image_url}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Building2 className="h-12 w-12 text-ink-muted/20" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <Badge variant="info">
                      <Users className="h-3 w-3" />
                      {room.capacity} คน
                    </Badge>
                  </div>
                </div>

                {/* Room info */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-base font-medium text-ink">{room.name}</h3>
                    {room.description && (
                      <p className="text-sm text-ink-muted mt-0.5 line-clamp-2">
                        {room.description}
                      </p>
                    )}
                  </div>

                  {/* Location */}
                  {(room.location || room.floor) && (
                    <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {[room.floor, room.location].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  )}

                  {/* Amenities */}
                  {room.amenities && room.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {room.amenities.slice(0, 4).map((amenity: string) => {
                        const Icon = AMENITY_ICONS[amenity];
                        return (
                          <span
                            key={amenity}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-surface-2 rounded text-[11px] text-ink-muted"
                            title={AMENITY_LABELS[amenity as Amenity] || amenity}
                          >
                            {Icon && <Icon className="h-3 w-3" />}
                            {AMENITY_LABELS[amenity as Amenity] || amenity}
                          </span>
                        );
                      })}
                      {room.amenities.length > 4 && (
                        <span className="inline-flex items-center px-2 py-1 bg-surface-2 rounded text-[11px] text-ink-muted">
                          +{room.amenities.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
