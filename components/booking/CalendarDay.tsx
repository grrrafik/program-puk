"use client";

import type { BookingCalendarCell } from "@/lib/booking/types";

type CalendarDayProps = {
  cell: BookingCalendarCell;
  isMuted: boolean;
  onClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
};

export function CalendarDay({ cell, isMuted, onClick }: CalendarDayProps) {
  if (cell.type === "empty") {
    return (
      <div className="aspect-square border-[3px] border-[rgb(255_225_157_/_0.55)] bg-transparent" />
    );
  }

  const cellStyle =
    cell.status === "playing" || cell.status === "unavailable"
      ? "bg-[color:var(--color-accent)] text-[color:var(--color-date-text)]"
      : "bg-[color:var(--color-surface)] text-[color:var(--color-foreground)]";

  return (
    <button
      type="button"
      onClick={() => onClick(cell)}
      className={`aspect-square text-center font-[var(--font-roboto-slab)] text-[0.98rem] leading-none transition-opacity md:text-[1.08rem] ${cellStyle} ${
        isMuted ? "opacity-45" : "opacity-100 hover:opacity-92"
      }`}
      aria-disabled={isMuted ? "true" : undefined}
    >
      {cell.dayNumber}
    </button>
  );
}
