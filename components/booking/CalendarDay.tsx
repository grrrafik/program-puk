"use client";

import type { MouseEvent } from "react";

import type { BookingCalendarCell } from "@/lib/booking/types";

type CalendarDayProps = {
  cell: BookingCalendarCell;
  isMuted: boolean;
  isSelected: boolean;
  onClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
  onUnavailableDayClick: (cell: Extract<BookingCalendarCell, { type: "day" }>) => void;
};

export function CalendarDay({
  cell,
  isMuted,
  isSelected,
  onClick,
  onUnavailableDayClick,
}: CalendarDayProps) {
  if (cell.type === "empty") {
    return (
      <div className="aspect-square border-[3px] border-[rgb(255_225_157_/_0.55)] bg-transparent" />
    );
  }

  const dayCell = cell;

  const isSelectable = !isMuted && !dayCell.isPast && dayCell.status === "available";
  const isDarkUnavailableDay =
    !dayCell.isPast &&
    (dayCell.status === "playing" || dayCell.status === "unavailable");
  const canReceiveClick = isSelectable || isDarkUnavailableDay;
  const cellStyle =
    dayCell.status === "playing" || dayCell.status === "unavailable"
      ? "bg-[color:var(--color-accent)] text-[color:var(--color-date-text)]"
      : "bg-[color:var(--color-surface)] text-[color:var(--color-foreground)]";
  const stateStyle = dayCell.isPast
    ? "cursor-default opacity-45"
    : isMuted
      ? "opacity-45"
      : isSelectable
        ? "opacity-100 hover:opacity-92"
        : isDarkUnavailableDay
          ? "opacity-100 hover:opacity-92"
          : "cursor-default opacity-100";
  const selectedStyle = isSelected
    ? "ring-3 ring-inset ring-[color:var(--color-accent)]"
    : "";

  function handleButtonClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (isSelectable) {
      onClick(dayCell);
      return;
    }

    if (isDarkUnavailableDay) {
      onUnavailableDayClick(dayCell);
    }
  }

  return (
    <button
      type="button"
      onClick={handleButtonClick}
      disabled={!canReceiveClick}
      aria-disabled={!isSelectable}
      aria-pressed={isSelected}
      className={`aspect-square text-center font-[var(--font-roboto-slab)] text-[0.88rem] leading-none transition-opacity md:text-[0.98rem] ${cellStyle} ${selectedStyle} ${stateStyle}`}
    >
      {dayCell.dayNumber}
    </button>
  );
}
