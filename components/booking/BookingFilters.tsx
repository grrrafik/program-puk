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
    <div className="space-y-2 lg:flex lg:items-end lg:justify-between lg:gap-7 lg:space-y-0">
      <div className="grid gap-1.5 lg:min-w-0 lg:flex-1 lg:grid-cols-[minmax(0,12.6rem)_7.5rem_5.9rem] lg:items-end">
        <div className="space-y-0.5">
          <label
            htmlFor="booking-show"
            className="block font-[var(--font-enriqueta)] text-[1.08rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]"
          >
            představení
          </label>
          <div className="relative">
            <select
              id="booking-show"
              value={selectedShow}
              onChange={(event) => onShowChange(event.target.value)}
              className="h-[2.45rem] w-full appearance-none border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 pr-7 font-[var(--font-enriqueta)] text-[1rem] leading-none text-[color:var(--color-date-text)] outline-none md:text-[1.1rem]"
            >
              {shows.map((show) => (
                <option key={show.value} value={show.value}>
                  {show.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 h-0 w-0 -translate-y-1/2 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-[color:var(--color-date-text)]" />
          </div>
        </div>

        <div className="space-y-0.5">
          <label
            htmlFor="booking-postcode"
            className="block font-[var(--font-enriqueta)] text-[1.08rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]"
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
            className="h-[2.45rem] w-full border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 font-[var(--font-enriqueta)] text-[1rem] leading-none text-[color:var(--color-date-text)] outline-none placeholder:text-[color:var(--color-date-text)]/70 md:text-[1.1rem]"
          />
        </div>

        <div className="space-y-0.5 pt-2 flex flex-col items-center lg:block lg:pt-0">
          <div className="hidden h-[1.08rem] lg:block" aria-hidden="true" />
          <button
            type="button"
            onClick={onApplyPostcode}
            className={`h-[2.45rem] w-[38%] min-w-[7rem] border px-2.5 font-[var(--font-enriqueta)] text-[0.98rem] leading-none md:w-full md:min-w-0 md:text-[1.05rem] ${
              isPostcodeValid
                ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-[color:var(--color-date-text)]"
                : "border-[3px] border-[color:var(--color-accent)] bg-transparent text-[color:var(--color-muted)]"
            }`}
          >
            Zobrazit
          </button>
        </div>
      </div>

      <div className="flex items-center gap-x-3.5 gap-y-2 whitespace-nowrap lg:shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="flex h-7 w-7 items-center justify-center bg-[color:var(--color-accent)] font-[var(--font-enriqueta)] text-[0.92rem] text-[color:var(--color-date-text)]">
            13
          </div>
          <span className="font-[var(--font-enriqueta)] text-[1rem] leading-none font-bold text-[color:var(--color-foreground)]">
            hrajeme
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-7 w-7 items-center justify-center bg-[color:var(--color-surface)] font-[var(--font-enriqueta)] text-[0.92rem] text-[color:var(--color-foreground)]">
            13
          </div>
          <span className="font-[var(--font-enriqueta)] text-[1rem] leading-none font-bold text-[color:var(--color-foreground)]">
            volný termín
          </span>
        </div>
      </div>
    </div>
  );
}
