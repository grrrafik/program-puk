import type {
  BookingAvailabilityByDate,
  BookingCalendarCell,
  BookingMonthModel,
} from "@/lib/booking/types";

const GRID_CELL_COUNT = 42;

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("cs-CZ", {
  month: "long",
});

const YEAR_LABEL_FORMATTER = new Intl.DateTimeFormat("cs-CZ", {
  year: "numeric",
});

const SELECTED_DATE_FORMATTER = new Intl.DateTimeFormat("cs-CZ", {
  weekday: "long",
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

export const CZECH_WEEKDAY_INITIALS = ["P", "Ú", "S", "Č", "P", "S", "N"];

export function createMonthDate(year: number, monthIndex: number) {
  return new Date(year, monthIndex, 1);
}

export function addMonths(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new Error(`Invalid local date: ${dateString}`);
  }

  return new Date(year, month - 1, day);
}

export function parseMonthKey(value: string) {
  const [yearValue, monthValue] = value.split("-");
  const year = Number(yearValue);
  const month = Number(monthValue);

  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return null;
  }

  return createMonthDate(year, month - 1);
}

function getCzechWeekdayIndex(date: Date) {
  return (date.getDay() + 6) % 7;
}

function getLeadingEmptyCellCount(monthDate: Date) {
  return getCzechWeekdayIndex(monthDate);
}

function getDaysInMonth(monthDate: Date) {
  return new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
}

export function buildMonthModel(
  monthDate: Date,
  todayDateKey: string,
  availabilityByDate: BookingAvailabilityByDate = {}
): BookingMonthModel {
  const leadingEmptyCellCount = getLeadingEmptyCellCount(monthDate);
  const daysInMonth = getDaysInMonth(monthDate);
  const cells: BookingCalendarCell[] = [];

  for (let index = 0; index < leadingEmptyCellCount; index += 1) {
    cells.push({
      key: `empty-start-${monthDate.getFullYear()}-${monthDate.getMonth()}-${index}`,
      type: "empty",
    });
  }

  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    const dayDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNumber);
    const dateKey = toLocalDateKey(dayDate);

    cells.push({
      key: dateKey,
      type: "day",
      date: dayDate,
      dateKey,
      dayNumber,
      status: availabilityByDate[dateKey] ?? "available",
      isCurrentMonth: true,
      isPast: dateKey < todayDateKey,
    });
  }

  while (cells.length < GRID_CELL_COUNT) {
    cells.push({
      key: `empty-end-${monthDate.getFullYear()}-${monthDate.getMonth()}-${cells.length}`,
      type: "empty",
    });
  }

  return {
    key: `${monthDate.getFullYear()}-${monthDate.getMonth()}`,
    monthDate,
    monthLabel: MONTH_LABEL_FORMATTER.format(monthDate).toUpperCase(),
    yearLabel: YEAR_LABEL_FORMATTER.format(monthDate),
    cells,
  };
}

export function buildVisibleMonths(
  baseMonthDate: Date,
  count: number,
  todayDateKey: string,
  availabilityByDate: BookingAvailabilityByDate = {}
) {
  return Array.from({ length: count }, (_, index) =>
    buildMonthModel(addMonths(baseMonthDate, index), todayDateKey, availabilityByDate)
  );
}

export function formatSelectedBookingDate(date: Date) {
  return SELECTED_DATE_FORMATTER.format(date);
}
