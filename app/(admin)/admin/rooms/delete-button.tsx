"use client";

import { useState } from "react";
import { deleteRoom } from "@/app/actions/rooms";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export function DeleteRoomButton({
  roomId,
  roomName,
}: {
  roomId: string;
  roomName: string;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    const result = await deleteRoom(roomId);
    setIsDeleting(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(`ลบห้อง "${roomName}" แล้ว`);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <Button
        variant="danger"
        size="sm"
        icon={<Trash2 className="h-3.5 w-3.5" />}
        onClick={() => setShowConfirm(true)}
      >
        ลบ
      </Button>

      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="ยืนยันการลบ"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            คุณต้องการลบห้อง <strong className="text-ink">{roomName}</strong>{" "}
            หรือไม่? การจองทั้งหมดที่เกี่ยวข้องจะถูกลบด้วย
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowConfirm(false)}
            >
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDelete}
            >
              ลบห้อง
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
