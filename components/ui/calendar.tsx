"use client";

import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
  isBefore,
} from "date-fns";
import { th } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarPickerProps {
  selected?: Date;
  onSelect: (date: Date) => void;
  disablePast?: boolean;
  className?: string;
}

export function CalendarPicker({
  selected,
  onSelect,
  disablePast = true,
  className = "",
}: CalendarPickerProps) {
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekDays = ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"];

  return (
    <div className={`w-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium text-ink">
          {format(currentMonth, "MMMM yyyy", { locale: th })}
        </span>
        <button
          type="button"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Week days */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-xs text-ink-muted text-center py-1.5 font-medium"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = selected && isSameDay(day, selected);
          const isPast = disablePast && isBefore(day, today);
          const isTodayDate = isToday(day);

          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={!isCurrentMonth || isPast}
              onClick={() => onSelect(day)}
              className={`
                aspect-square flex items-center justify-center
                text-sm rounded-md transition-all duration-150 cursor-pointer
                ${!isCurrentMonth ? "text-ink-muted/30 cursor-default" : ""}
                ${isPast && isCurrentMonth ? "text-ink-muted/40 cursor-not-allowed" : ""}
                ${isSelected ? "bg-primary text-white font-medium" : ""}
                ${!isSelected && isCurrentMonth && !isPast ? "hover:bg-surface-2 text-ink" : ""}
                ${isTodayDate && !isSelected ? "ring-1 ring-primary/40 text-primary-light" : ""}
              `}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
