import type {
  BookingCalendarCell,
  BookingDayStatus,
  BookingMonthModel,
} from "@/lib/booking/types";

const WEEK_START_INDEX = 1;
const WEEK_LENGTH = 7;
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

const PLACEHOLDER_UNAVAILABLE_DATES = new Set([
  "2026-04-14",
  "2026-04-16",
  "2026-04-19",
  "2026-05-07",
  "2026-05-15",
  "2026-05-21",
  "2026-05-22",
  "2026-06-16",
  "2026-06-18",
  "2026-06-23",
]);

export function createMonthDate(year: number, monthIndex: number) {
  return new Date(year, monthIndex, 1);
}

export function addMonths(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCzechWeekdayIndex(date: Date) {
  return (date.getDay() + 6) % 7;
}

function getLeadingEmptyCellCount(monthDate: Date) {
  return (getCzechWeekdayIndex(monthDate) - WEEK_START_INDEX + WEEK_LENGTH) % WEEK_LENGTH;
}

function getDaysInMonth(monthDate: Date) {
  return new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
}

function getPlaceholderStatus(isoDate: string): BookingDayStatus {
  return PLACEHOLDER_UNAVAILABLE_DATES.has(isoDate) ? "unavailable" : "available";
}

export function buildMonthModel(monthDate: Date): BookingMonthModel {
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
    const isoDate = toIsoDate(dayDate);

    cells.push({
      key: isoDate,
      type: "day",
      date: dayDate,
      isoDate,
      dayNumber,
      status: getPlaceholderStatus(isoDate),
      isCurrentMonth: true,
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

export function buildVisibleMonths(baseMonthDate: Date, count: number) {
  return Array.from({ length: count }, (_, index) =>
    buildMonthModel(addMonths(baseMonthDate, index))
  );
}

export function formatBookingSelection(date: Date, showTitle: string) {
  return `Vybrali jste ${SELECTED_DATE_FORMATTER.format(date)}, představení ${showTitle}!`;
}
