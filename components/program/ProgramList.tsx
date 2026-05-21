"use client";

import { useState } from "react";

import { MonthFilter } from "@/components/program/MonthFilter";
import { ProgramCard } from "@/components/program/ProgramCard";
import {
  getProgramMonthOptions,
  getProgramYearOptions,
} from "@/lib/program/parsers";
import type { ProgramEvent } from "@/lib/program/types";

type ProgramListProps = {
  events: ProgramEvent[];
};

export function ProgramList({ events }: ProgramListProps) {
  const monthOptions = getProgramMonthOptions();
  const yearOptions = getProgramYearOptions(events);
  const initialEvent = events[0];
  const currentDate = new Date();
  const currentMonthKey = String(currentDate.getMonth() + 1).padStart(2, "0");
  const currentYearKey = String(currentDate.getFullYear());
  const defaultMonth =
    monthOptions.find((option) => option.value === currentMonthKey)?.value ??
    initialEvent?.monthKey ??
    monthOptions[0]?.value ??
    "01";
  const defaultYear =
    yearOptions.find((option) => option.value === currentYearKey)?.value ??
    initialEvent?.yearKey ??
    yearOptions[0]?.value ??
    "";
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedYear, setSelectedYear] = useState(defaultYear);

  const filteredEvents = events.filter(
    (event) => event.monthKey === selectedMonth && event.yearKey === selectedYear
  );

  return (
    <div className="space-y-3 md:space-y-4">
      <div className="grid max-w-[20.9rem] gap-1.5 md:grid-cols-[minmax(0,12.6rem)_7.5rem]">
        <MonthFilter
          id="month-filter"
          label="měsíc"
          options={monthOptions}
          selectedValue={selectedMonth}
          onChange={setSelectedMonth}
        />
        <MonthFilter
          id="year-filter"
          label="rok"
          options={yearOptions}
          selectedValue={selectedYear}
          onChange={setSelectedYear}
        />
      </div>

      {filteredEvents.length > 0 ? (
        <div className="space-y-3.5 md:space-y-2">
          {filteredEvents.map((event) => (
            <ProgramCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface)] px-5 py-6 md:px-6 md:py-7">
          <div className="max-w-xl space-y-2">
            <h2 className="text-[1.85rem] leading-[0.92] font-bold text-[color:var(--color-foreground)] md:text-[2.35rem]">
              Program připravujeme
            </h2>
            <p className="text-[0.92rem] leading-[1.35] text-[color:var(--color-muted)]">
              Nové termíny budou doplněny později.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
