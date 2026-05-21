"use client";

import { CalendarDay } from "@/components/booking/CalendarDay";
import { CZECH_WEEKDAY_INITIALS } from "@/lib/booking/calendar";
import type { BookingCalendarCell, BookingMonthModel } from "@/lib/booking/types";

type CalendarMonthProps = {
  month: BookingMonthModel;
  isMuted: boolean;
  selectedDateKey: string | null;
  onDayClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
  onUnavailableDayClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
  className?: string;
};

export function CalendarMonth({
  month,
  isMuted,
  selectedDateKey,
  onDayClick,
  onUnavailableDayClick,
  className,
}: CalendarMonthProps) {
  return (
    <section className={className}>
      <div className="space-y-1">
        <div className="flex items-end justify-center gap-2 border-b border-[color:var(--color-border-strong)] pb-0.5 md:justify-between">
          <h2 className="font-[var(--font-roboto-slab)] text-[1.28rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]">
            {month.monthLabel}
          </h2>
          <p className="font-[var(--font-roboto-slab)] text-[1.16rem] leading-none text-[color:var(--color-foreground)] md:text-[1.08rem]">
            {month.yearLabel}
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center font-[var(--font-roboto-slab)] text-[0.72rem] text-[color:var(--color-muted)] md:text-[0.82rem]">
          {CZECH_WEEKDAY_INITIALS.map((weekday, index) => (
            <div key={`${month.key}-weekday-${index}-${weekday}`}>{weekday}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {month.cells.map((cell) => (
            <CalendarDay
              key={cell.key}
              cell={cell}
              isMuted={isMuted}
              isSelected={cell.type === "day" && cell.dateKey === selectedDateKey}
              onClick={onDayClick}
              onUnavailableDayClick={onUnavailableDayClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
