"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { BookingFilters } from "@/components/booking/BookingFilters";
import { BookingRequestForm } from "@/components/booking/BookingRequestForm";
import { CalendarMonth } from "@/components/booking/CalendarMonth";
import {
  addMonths,
  buildVisibleMonths,
  createMonthDate,
  formatSelectedBookingDate,
  toLocalDateKey,
} from "@/lib/booking/calendar";
import { BOOKING_VISIBLE_MONTH_COUNT } from "@/lib/booking/constants";
import type {
  BookingAvailabilityByDate,
  BookingAvailabilityResponse,
  BookingCalendarCell,
  BookingShowMetadata,
  BookingShowOption,
} from "@/lib/booking/types";

type BookingCalendarProps = {
  shows: BookingShowOption[];
  todayDateKey: string;
};

export function BookingCalendar({ shows, todayDateKey }: BookingCalendarProps) {
  const [selectedShow, setSelectedShow] = useState(shows[0]?.value ?? "any");
  const [postcode, setPostcode] = useState("");
  const [appliedPostcode, setAppliedPostcode] = useState("");
  const [baseMonthDate, setBaseMonthDate] = useState(() => {
    const [yearValue, monthValue] = todayDateKey.split("-");
    return createMonthDate(Number(yearValue), Number(monthValue) - 1);
  });
  const [postcodeMessage, setPostcodeMessage] = useState("");
  const [availabilityByDate, setAvailabilityByDate] =
    useState<BookingAvailabilityByDate>({});
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [hasResolvedAvailability, setHasResolvedAvailability] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [bookedDayMessage, setBookedDayMessage] = useState("");
  const requestSequenceRef = useRef(0);
  const bookedDayMessageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bookingFormSectionRef = useRef<HTMLDivElement>(null);

  const visibleMonths = useMemo(
    () =>
      buildVisibleMonths(
        baseMonthDate,
        BOOKING_VISIBLE_MONTH_COUNT,
        todayDateKey,
        availabilityByDate
      ),
    [availabilityByDate, baseMonthDate, todayDateKey]
  );

  const selectedShowOption =
    shows.find((show) => show.value === selectedShow) ?? null;
  const selectedShowLabel = selectedShowOption?.label ?? "jakékoli";
  const isPostcodeValid = /^\d{5}$/.test(postcode);
  const isCalendarActive =
    appliedPostcode !== "" &&
    appliedPostcode === postcode &&
    hasResolvedAvailability &&
    !isLoadingAvailability;
  const selectedDateKey = selectedDate ? toLocalDateKey(selectedDate) : null;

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
        setSelectedDate(null);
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
      setSelectedDate(null);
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
    setSelectedDate(null);
  }

  function handleApplyPostcode() {
    if (!isPostcodeValid) {
      resetResolvedAvailability();
      setPostcodeMessage("Je nutné vložit PSČ, díky.");
      return;
    }

    setSelectedDate(null);
    void loadAvailability(postcode, selectedShow, baseMonthDate);
  }

  function handleDayClick(cell: Extract<BookingCalendarCell, { type: "day" }>) {
    if (!isCalendarActive || cell.status !== "available" || cell.isPast) {
      return;
    }

    setPostcodeMessage("");
    setBookedDayMessage("");
    setSelectedDate(cell.date);
  }

  function handleUnavailableDayClick(cell: Extract<BookingCalendarCell, { type: "day" }>) {
    if (cell.isPast || cell.status === "available") {
      return;
    }

    setBookedDayMessage("Termín obsazen");

    if (bookedDayMessageTimeoutRef.current !== null) {
      clearTimeout(bookedDayMessageTimeoutRef.current);
    }

    bookedDayMessageTimeoutRef.current = setTimeout(() => {
      setBookedDayMessage("");
      bookedDayMessageTimeoutRef.current = null;
    }, 1800);
  }

  function handleShowChange(nextShow: string) {
    setSelectedShow(nextShow);
    setSelectedDate(null);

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

  const selectedShowSummary =
    selectedShow === "any" ? "domluvíme podle možností" : selectedShowLabel;
  const selectedShowMetadata: BookingShowMetadata | null =
    selectedShow === "any" ? null : selectedShowOption?.metadata ?? null;

  useEffect(() => {
    return () => {
      if (bookedDayMessageTimeoutRef.current !== null) {
        clearTimeout(bookedDayMessageTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      selectedDate === null ||
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 767px)").matches
    ) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      bookingFormSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [selectedDate]);

  return (
    <div className="space-y-3 md:space-y-3.5">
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

      <div className="mt-5 grid gap-4 md:mt-0 md:grid-cols-3 md:gap-5 lg:gap-6">
        {visibleMonths.map((month, index) => (
          <CalendarMonth
            key={month.key}
            month={month}
            isMuted={!isCalendarActive}
            selectedDateKey={selectedDateKey}
            onDayClick={handleDayClick}
            onUnavailableDayClick={handleUnavailableDayClick}
            className={index === 0 ? "mx-4 md:mx-0" : "hidden md:block"}
          />
        ))}
      </div>

      {bookedDayMessage ? (
        <div className="flex justify-center">
          <p
            aria-live="polite"
            className="text-center text-[0.82rem] text-[color:var(--color-accent)]"
          >
            {bookedDayMessage}
          </p>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleMonthChange(-1)}
          className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2 py-1.5 font-[var(--font-enriqueta)] text-[0.98rem] leading-none text-[color:var(--color-date-text)] md:text-[1.04rem]"
        >
          předchozí měsíc
        </button>
        <button
          type="button"
          onClick={() => handleMonthChange(1)}
          className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2 py-1.5 font-[var(--font-enriqueta)] text-[0.98rem] leading-none text-[color:var(--color-date-text)] md:text-[1.04rem]"
        >
          další měsíc
        </button>
      </div>

      {selectedDate ? (
        <div ref={bookingFormSectionRef} className="pt-4 md:pt-0">
          <BookingRequestForm
            postcode={appliedPostcode}
            selectedDateKey={selectedDateKey ?? ""}
            selectedDateLabel={formatSelectedBookingDate(selectedDate)}
            selectedShowLabel={selectedShowSummary}
            selectedShowMetadata={selectedShowMetadata}
          />
        </div>
      ) : null}
    </div>
  );
}
