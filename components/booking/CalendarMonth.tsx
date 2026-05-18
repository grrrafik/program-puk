"use client";

import { CalendarDay } from "@/components/booking/CalendarDay";
import { CZECH_WEEKDAY_INITIALS } from "@/lib/booking/calendar";
import type { BookingCalendarCell, BookingMonthModel } from "@/lib/booking/types";

type CalendarMonthProps = {
  month: BookingMonthModel;
  isMuted: boolean;
  onDayClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
  className?: string;
};

export function CalendarMonth({
  month,
  isMuted,
  onDayClick,
  className,
}: CalendarMonthProps) {
  return (
    <section className={className}>
      <div className="space-y-1.5">
        <div className="flex items-end justify-between gap-2 border-b border-[color:var(--color-border-strong)] pb-1">
          <h2 className="font-[var(--font-roboto-slab)] text-[1.2rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.4rem]">
            {month.monthLabel}
          </h2>
          <p className="font-[var(--font-roboto-slab)] text-[1.05rem] leading-none text-[color:var(--color-foreground)] md:text-[1.2rem]">
            {month.yearLabel}
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2.5 text-center font-[var(--font-roboto-slab)] text-[0.82rem] text-[color:var(--color-muted)] md:text-[0.94rem]">
          {CZECH_WEEKDAY_INITIALS.map((weekday) => (
            <div key={`${month.key}-${weekday}`}>{weekday}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2.5">
          {month.cells.map((cell) => (
            <CalendarDay
              key={cell.key}
              cell={cell}
              isMuted={isMuted}
              onClick={onDayClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
