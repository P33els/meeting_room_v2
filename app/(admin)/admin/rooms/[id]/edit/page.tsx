import { getRoomById } from "@/app/actions/rooms";
import { getCurrentUser } from "@/app/actions/auth";
import { redirect, notFound } from "next/navigation";
import { EditRoomForm } from "./edit-form";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditRoomPage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") redirect("/dashboard");

  const { id } = await params;
  const room = await getRoomById(id);
  if (!room) notFound();

  return (
    <div className="animate-fade-in">
      <EditRoomForm room={room} />
    </div>
  );
}
