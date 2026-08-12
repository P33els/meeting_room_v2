import { getRoomById } from "@/app/actions/rooms";
import { notFound } from "next/navigation";
import { BookingForm } from "./booking-form";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const room = await getRoomById(id);
  return {
    title: room ? `จอง ${room.name}` : "ห้องประชุม",
  };
}

export default async function RoomDetailPage({ params }: Props) {
  const { id } = await params;
  const room = await getRoomById(id);

  if (!room) {
    notFound();
  }

  return (
    <div className="animate-fade-in">
      <BookingForm room={room} />
    </div>
  );
}
