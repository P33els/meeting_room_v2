"use client";

import { useActionState, useState } from "react";
import { updateBookingStatus, type BookingActionState } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Check, X } from "lucide-react";
import toast from "react-hot-toast";

export function ApprovalActions({ bookingId }: { bookingId: string }) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [approveState, approveAction, approving] = useActionState<
    BookingActionState,
    FormData
  >(updateBookingStatus, {});
  const [rejectState, rejectAction, rejecting] = useActionState<
    BookingActionState,
    FormData
  >(updateBookingStatus, {});

  return (
    <div className="flex items-center gap-2 shrink-0">
      {/* Approve */}
      <form action={approveAction}>
        <input type="hidden" name="bookingId" value={bookingId} />
        <input type="hidden" name="status" value="approved" />
        <Button
          type="submit"
          size="sm"
          isLoading={approving}
          icon={<Check className="h-4 w-4" />}
          className="bg-success hover:bg-success/80"
        >
          อนุมัติ
        </Button>
      </form>

      {/* Reject */}
      <Button
        variant="danger"
        size="sm"
        icon={<X className="h-4 w-4" />}
        onClick={() => setShowRejectModal(true)}
      >
        ปฏิเสธ
      </Button>

      <Modal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="ปฏิเสธการจอง"
        size="sm"
      >
        <form action={rejectAction} className="space-y-4">
          <input type="hidden" name="bookingId" value={bookingId} />
          <input type="hidden" name="status" value="rejected" />
          <Textarea
            name="rejectionReason"
            label="เหตุผลในการปฏิเสธ"
            placeholder="กรุณาระบุเหตุผล..."
          />
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowRejectModal(false)}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={rejecting}
            >
              ยืนยันปฏิเสธ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
