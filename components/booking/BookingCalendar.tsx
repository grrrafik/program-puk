"use client";

import { useMemo, useState } from "react";

import { BookingFilters } from "@/components/booking/BookingFilters";
import { BookingSelectionModal } from "@/components/booking/BookingSelectionModal";
import { CalendarMonth } from "@/components/booking/CalendarMonth";
import {
  addMonths,
  buildVisibleMonths,
  createMonthDate,
  formatBookingSelection,
} from "@/lib/booking/calendar";
import type { BookingCalendarCell, BookingShowOption } from "@/lib/booking/types";

type BookingCalendarProps = {
  shows: BookingShowOption[];
};

const INITIAL_MONTH = createMonthDate(2026, 3);

export function BookingCalendar({ shows }: BookingCalendarProps) {
  const [selectedShow, setSelectedShow] = useState(shows[0]?.value ?? "any");
  const [postcode, setPostcode] = useState("");
  const [appliedPostcode, setAppliedPostcode] = useState("");
  const [baseMonthDate, setBaseMonthDate] = useState(INITIAL_MONTH);
  const [postcodeMessage, setPostcodeMessage] = useState("");
  const [selectionMessage, setSelectionMessage] = useState<string | null>(null);

  const visibleMonths = useMemo(
    () => buildVisibleMonths(baseMonthDate, 3),
    [baseMonthDate]
  );

  const selectedShowLabel =
    shows.find((show) => show.value === selectedShow)?.label ?? "jakékoli";
  const isPostcodeValid = /^\d{5}$/.test(postcode);
  const isCalendarActive = appliedPostcode !== "" && appliedPostcode === postcode;

  function handleApplyPostcode() {
    if (!isPostcodeValid) {
      setAppliedPostcode("");
      setPostcodeMessage("Je nutné vložit PSČ, díky.");
      return;
    }

    setAppliedPostcode(postcode);
    setPostcodeMessage("");
  }

  function handleDayClick(cell: Extract<BookingCalendarCell, { type: "day" }>) {
    if (!isCalendarActive) {
      setPostcodeMessage("Je nutné vložit PSČ, díky.");
      return;
    }

    setPostcodeMessage("");

    if (cell.status === "unavailable") {
      return;
    }

    const showLabel =
      selectedShow === "any" ? "jakékoli představení" : selectedShowLabel;
    setSelectionMessage(formatBookingSelection(cell.date, showLabel));
  }

  return (
    <>
      <div className="space-y-4">
        <BookingFilters
          shows={shows}
          selectedShow={selectedShow}
          postcode={postcode}
          isPostcodeValid={isPostcodeValid}
          onShowChange={setSelectedShow}
          onPostcodeChange={(value) => {
            const sanitizedValue = value.replace(/\D/g, "").slice(0, 5);
            setPostcode(sanitizedValue);
            setAppliedPostcode("");
            if (sanitizedValue === "") {
              setPostcodeMessage("");
            }
          }}
          onApplyPostcode={handleApplyPostcode}
        />

        {postcodeMessage ? (
          <p className="text-sm text-[color:var(--color-accent)]">
            {postcodeMessage}
          </p>
        ) : null}

        <div className="grid gap-5 md:grid-cols-3 md:gap-7 lg:gap-9">
          {visibleMonths.map((month, index) => (
            <CalendarMonth
              key={month.key}
              month={month}
              isMuted={!isCalendarActive}
              onDayClick={handleDayClick}
              className={index === 0 ? "" : "hidden md:block"}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBaseMonthDate((current) => addMonths(current, -1))}
            className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 py-1.5 font-[var(--font-enriqueta)] text-[1.1rem] leading-none text-[color:var(--color-date-text)]"
          >
            předchozí měsíc
          </button>
          <button
            type="button"
            onClick={() => setBaseMonthDate((current) => addMonths(current, 1))}
            className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 py-1.5 font-[var(--font-enriqueta)] text-[1.1rem] leading-none text-[color:var(--color-date-text)]"
          >
            další měsíc
          </button>
        </div>
      </div>

      <BookingSelectionModal
        isOpen={selectionMessage !== null}
        message={selectionMessage ?? ""}
        onClose={() => setSelectionMessage(null)}
      />
    </>
  );
}
