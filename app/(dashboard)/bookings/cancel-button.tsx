"use client";

import { useActionState } from "react";
import { updateBookingStatus, type BookingActionState } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [state, formAction, isPending] = useActionState<BookingActionState, FormData>(
    updateBookingStatus,
    {}
  );

  return (
    <form action={formAction}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="status" value="cancelled" />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        isLoading={isPending}
        icon={<X className="h-3.5 w-3.5" />}
        className="text-ink-muted hover:text-danger"
      >
        ยกเลิก
      </Button>
    </form>
  );
}
