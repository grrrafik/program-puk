"use client";

import { useMemo, useRef, useState } from "react";

import { BookingFilters } from "@/components/booking/BookingFilters";
import { BookingSelectionModal } from "@/components/booking/BookingSelectionModal";
import { CalendarMonth } from "@/components/booking/CalendarMonth";
import {
  addMonths,
  buildVisibleMonths,
  createMonthDate,
  formatBookingSelection,
  toLocalDateKey,
} from "@/lib/booking/calendar";
import { BOOKING_VISIBLE_MONTH_COUNT } from "@/lib/booking/constants";
import type {
  BookingAvailabilityByDate,
  BookingAvailabilityResponse,
  BookingCalendarCell,
  BookingShowOption,
} from "@/lib/booking/types";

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
  const [availabilityByDate, setAvailabilityByDate] =
    useState<BookingAvailabilityByDate>({});
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [hasResolvedAvailability, setHasResolvedAvailability] = useState(false);
  const requestSequenceRef = useRef(0);

  const visibleMonths = useMemo(
    () => buildVisibleMonths(baseMonthDate, BOOKING_VISIBLE_MONTH_COUNT, availabilityByDate),
    [availabilityByDate, baseMonthDate]
  );

  const selectedShowLabel =
    shows.find((show) => show.value === selectedShow)?.label ?? "jakékoli";
  const isPostcodeValid = /^\d{5}$/.test(postcode);
  const isCalendarActive =
    appliedPostcode !== "" &&
    appliedPostcode === postcode &&
    hasResolvedAvailability &&
    !isLoadingAvailability;

  async function loadAvailability(
    nextPostcode: string,
    nextShow: string,
    nextBaseMonthDate: Date
  ) {
    const requestId = requestSequenceRef.current + 1;
    requestSequenceRef.current = requestId;
    setIsLoadingAvailability(true);
    setPostcodeMessage("");

    try {
      const searchParams = new URLSearchParams({
        postcode: nextPostcode,
        show: nextShow,
        baseMonth: toLocalDateKey(nextBaseMonthDate).slice(0, 7),
        monthCount: String(BOOKING_VISIBLE_MONTH_COUNT),
      });
      const response = await fetch(`/api/booking-availability?${searchParams.toString()}`, {
        method: "GET",
      });
      const payload = (await response.json()) as BookingAvailabilityResponse;

      if (requestSequenceRef.current !== requestId) {
        return;
      }

      if (!response.ok || payload.errorMessage) {
        setAvailabilityByDate({});
        setAppliedPostcode("");
        setHasResolvedAvailability(false);
        setPostcodeMessage(
          payload.errorMessage ?? "Dostupnost se nepodařilo načíst."
        );
        return;
      }

      setAvailabilityByDate(payload.availabilityByDate);
      setAppliedPostcode(nextPostcode);
      setHasResolvedAvailability(true);
      setPostcodeMessage("");
    } catch {
      if (requestSequenceRef.current !== requestId) {
        return;
      }

      setAvailabilityByDate({});
      setAppliedPostcode("");
      setHasResolvedAvailability(false);
      setPostcodeMessage("Dostupnost se nepodařilo načíst.");
    } finally {
      if (requestSequenceRef.current === requestId) {
        setIsLoadingAvailability(false);
      }
    }
  }

  function resetResolvedAvailability() {
    requestSequenceRef.current += 1;
    setAvailabilityByDate({});
    setAppliedPostcode("");
    setHasResolvedAvailability(false);
    setIsLoadingAvailability(false);
  }

  function handleApplyPostcode() {
    if (!isPostcodeValid) {
      resetResolvedAvailability();
      setPostcodeMessage("Je nutné vložit PSČ, díky.");
      return;
    }

    void loadAvailability(postcode, selectedShow, baseMonthDate);
  }

  function handleDayClick(cell: Extract<BookingCalendarCell, { type: "day" }>) {
    if (!isCalendarActive) {
      setPostcodeMessage("Je nutné vložit PSČ, díky.");
      return;
    }

    setPostcodeMessage("");

    if (cell.status !== "available") {
      return;
    }

    const showLabel =
      selectedShow === "any" ? "jakékoli představení" : selectedShowLabel;
    setSelectionMessage(formatBookingSelection(cell.date, showLabel));
  }

  function handleShowChange(nextShow: string) {
    setSelectedShow(nextShow);

    if (appliedPostcode !== "" && appliedPostcode === postcode && hasResolvedAvailability) {
      void loadAvailability(postcode, nextShow, baseMonthDate);
    }
  }

  function handlePostcodeChange(value: string) {
    const sanitizedValue = value.replace(/\D/g, "").slice(0, 5);
    setPostcode(sanitizedValue);
    resetResolvedAvailability();

    if (sanitizedValue === "") {
      setPostcodeMessage("");
    }
  }

  function handleMonthChange(offset: number) {
    const nextBaseMonthDate = addMonths(baseMonthDate, offset);
    setBaseMonthDate(nextBaseMonthDate);

    if (appliedPostcode !== "" && appliedPostcode === postcode && hasResolvedAvailability) {
      void loadAvailability(postcode, selectedShow, nextBaseMonthDate);
    }
  }

  return (
    <>
      <div className="space-y-4">
        <BookingFilters
          shows={shows}
          selectedShow={selectedShow}
          postcode={postcode}
          isPostcodeValid={isPostcodeValid}
          onShowChange={handleShowChange}
          onPostcodeChange={handlePostcodeChange}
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
            onClick={() => handleMonthChange(-1)}
            className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 py-1.5 font-[var(--font-enriqueta)] text-[1.1rem] leading-none text-[color:var(--color-date-text)]"
          >
            předchozí měsíc
          </button>
          <button
            type="button"
            onClick={() => handleMonthChange(1)}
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
