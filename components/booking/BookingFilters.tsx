"use client";

import type { BookingShowOption } from "@/lib/booking/types";

type BookingFiltersProps = {
  shows: BookingShowOption[];
  selectedShow: string;
  postcode: string;
  isPostcodeValid: boolean;
  onShowChange: (value: string) => void;
  onPostcodeChange: (value: string) => void;
  onApplyPostcode: () => void;
};

export function BookingFilters({
  shows,
  selectedShow,
  postcode,
  isPostcodeValid,
  onShowChange,
  onPostcodeChange,
  onApplyPostcode,
}: BookingFiltersProps) {
  return (
    <div className="space-y-2.5 lg:flex lg:items-end lg:justify-between lg:gap-8 lg:space-y-0">
      <div className="grid gap-2.5 lg:min-w-0 lg:flex-1 lg:grid-cols-[minmax(0,15.5rem)_9.25rem_7.25rem] lg:items-end">
        <div className="space-y-1">
          <label
            htmlFor="booking-show"
            className="block font-[var(--font-enriqueta)] text-[1.35rem] leading-none font-bold text-[color:var(--color-foreground)]"
          >
            představení
          </label>
          <div className="relative">
            <select
              id="booking-show"
              value={selectedShow}
              onChange={(event) => onShowChange(event.target.value)}
              className="h-[3.1rem] w-full appearance-none border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-3 pr-9 font-[var(--font-enriqueta)] text-[1.3rem] leading-none text-[color:var(--color-date-text)] outline-none"
            >
              {shows.map((show) => (
                <option key={show.value} value={show.value}>
                  {show.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 h-0 w-0 -translate-y-1/2 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[color:var(--color-date-text)]" />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="booking-postcode"
            className="block font-[var(--font-enriqueta)] text-[1.35rem] leading-none font-bold text-[color:var(--color-foreground)]"
          >
            vložte PSČ
          </label>
          <input
            id="booking-postcode"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="11111"
            value={postcode}
            onChange={(event) => onPostcodeChange(event.target.value)}
            className="h-[3.1rem] w-full border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-3 font-[var(--font-enriqueta)] text-[1.3rem] leading-none text-[color:var(--color-date-text)] outline-none placeholder:text-[color:var(--color-date-text)]/70"
          />
        </div>

        <div className="space-y-1">
          <div className="hidden h-[1.35rem] lg:block" aria-hidden="true" />
          <button
            type="button"
            onClick={onApplyPostcode}
            className={`h-[3.1rem] w-full border px-3 font-[var(--font-enriqueta)] text-[1.3rem] leading-none ${
              isPostcodeValid
                ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-[color:var(--color-date-text)]"
                : "border-[3px] border-[color:var(--color-accent)] bg-transparent text-[color:var(--color-muted)]"
            }`}
          >
            Zobrazit
          </button>
        </div>
      </div>

      <div className="flex items-center gap-x-5 gap-y-2 whitespace-nowrap lg:shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="flex h-8 w-8 items-center justify-center bg-[color:var(--color-accent)] font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-date-text)]">
            13
          </div>
          <span className="font-[var(--font-enriqueta)] text-[1.15rem] leading-none font-bold text-[color:var(--color-foreground)]">
            hrajeme
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-8 w-8 items-center justify-center bg-[color:var(--color-surface)] font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-foreground)]">
            13
          </div>
          <span className="font-[var(--font-enriqueta)] text-[1.15rem] leading-none font-bold text-[color:var(--color-foreground)]">
            volný termín
          </span>
        </div>
      </div>
    </div>
  );
}
