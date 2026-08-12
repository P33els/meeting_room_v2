"use client";

import { useState, useCallback, useMemo } from "react";
import { Clock } from "lucide-react";

interface TimeSlot {
  time: string;
  available: boolean;
}

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  onSelectionChange: (startTime: string, endTime: string) => void;
  className?: string;
}

export function TimeSlotPicker({
  slots,
  onSelectionChange,
  className = "",
}: TimeSlotPickerProps) {
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  const handleSlotClick = useCallback(
    (index: number) => {
      if (!slots[index].available) return;

      if (selectedStart === null || selectedEnd !== null) {
        // Start new selection
        setSelectedStart(index);
        setSelectedEnd(null);
        // Single slot = 30 min (need at least one slot to form a valid booking)
        const endSlotIndex = index + 1;
        if (endSlotIndex < slots.length) {
          const endTime = slots[endSlotIndex]?.time || calculateEndTime(slots[index].time);
          onSelectionChange(slots[index].time, endTime);
        }
      } else {
        // Extend selection
        if (index <= selectedStart) {
          // Clicking before start — reset
          setSelectedStart(index);
          setSelectedEnd(null);
          const endSlotIndex = index + 1;
          if (endSlotIndex < slots.length) {
            onSelectionChange(slots[index].time, slots[endSlotIndex].time);
          }
          return;
        }

        // Check all slots between start and clicked are available
        let allAvailable = true;
        for (let i = selectedStart; i <= index; i++) {
          if (!slots[i].available) {
            allAvailable = false;
            break;
          }
        }

        if (allAvailable) {
          setSelectedEnd(index);
          const endSlotIndex = index + 1;
          const endTime =
            endSlotIndex < slots.length
              ? slots[endSlotIndex].time
              : calculateEndTime(slots[index].time);
          onSelectionChange(slots[selectedStart].time, endTime);
        }
      }
    },
    [slots, selectedStart, selectedEnd, onSelectionChange]
  );

  const isSelected = useCallback(
    (index: number) => {
      if (selectedStart === null) return false;
      const end = selectedEnd ?? selectedStart;
      return index >= selectedStart && index <= end;
    },
    [selectedStart, selectedEnd]
  );

  // Group by hours for a cleaner layout
  const morningSlots = useMemo(() => slots.filter((_, i) => i < 10), [slots]); // 07:00 - 11:30
  const afternoonSlots = useMemo(() => slots.filter((_, i) => i >= 10), [slots]); // 12:00 - 20:30

  const selectedRange = useMemo(() => {
    if (selectedStart === null) return null;
    const end = selectedEnd ?? selectedStart;
    const endSlotIndex = end + 1;
    const endTime =
      endSlotIndex < slots.length
        ? slots[endSlotIndex].time
        : calculateEndTime(slots[end].time);
    return {
      start: slots[selectedStart].time,
      end: endTime,
      slotCount: end - selectedStart + 1,
    };
  }, [selectedStart, selectedEnd, slots]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Selected range display */}
      {selectedRange && (
        <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-md">
          <Clock className="h-4 w-4 text-primary-light" />
          <span className="text-sm text-primary-light font-medium">
            {selectedRange.start} — {selectedRange.end} ({selectedRange.slotCount * 30} นาที)
          </span>
        </div>
      )}

      {/* Morning slots */}
      <div>
        <p className="text-xs text-ink-muted mb-2 font-medium">เช้า</p>
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
          {morningSlots.map((slot, _i) => {
            const globalIndex = slots.indexOf(slot);
            return (
              <SlotButton
                key={slot.time}
                slot={slot}
                selected={isSelected(globalIndex)}
                onClick={() => handleSlotClick(globalIndex)}
              />
            );
          })}
        </div>
      </div>

      {/* Afternoon slots */}
      <div>
        <p className="text-xs text-ink-muted mb-2 font-medium">บ่าย — ค่ำ</p>
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
          {afternoonSlots.map((slot) => {
            const globalIndex = slots.indexOf(slot);
            return (
              <SlotButton
                key={slot.time}
                slot={slot}
                selected={isSelected(globalIndex)}
                onClick={() => handleSlotClick(globalIndex)}
              />
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-ink-muted pt-1">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-surface-2 border border-hairline" />
          ว่าง
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary" />
          เลือกแล้ว
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-ink-muted/20" />
          ไม่ว่าง
        </span>
      </div>
    </div>
  );
}

function SlotButton({
  slot,
  selected,
  onClick,
}: {
  slot: TimeSlot;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!slot.available}
      onClick={onClick}
      className={`
        px-2 py-2 text-xs font-medium rounded-md transition-all duration-150
        cursor-pointer select-none
        ${
          selected
            ? "bg-primary text-white shadow-sm"
            : slot.available
              ? "bg-surface-2 text-ink border border-hairline hover:border-primary/40 hover:bg-surface-1"
              : "bg-ink-muted/10 text-ink-muted/40 cursor-not-allowed line-through"
        }
      `}
    >
      {slot.time}
    </button>
  );
}

function calculateEndTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const totalMinutes = h * 60 + m + 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}
