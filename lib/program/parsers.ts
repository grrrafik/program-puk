import { parseCsv, type CsvRecord } from "@/lib/csv/parseCsv";
import { PROGRAM_HEADERS } from "@/lib/program/constants";
import { getMonthName } from "@/lib/program/formatters";
import type {
  ProgramEvent,
  ProgramFilterOption,
  ProgramSheetRow,
  ProgramVisibility,
} from "@/lib/program/types";

function normalizeValue(value: string) {
  return value.trim();
}

function normalizeOptionalValue(value: string) {
  const trimmedValue = normalizeValue(value);
  return trimmedValue === "" ? null : trimmedValue;
}

function normalizeOptionalTimeValue(value: string) {
  const trimmedValue = normalizeValue(value);

  if (trimmedValue === "") {
    return null;
  }

  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmedValue);

  if (match === null) {
    return trimmedValue;
  }

  const [, hours, minutes] = match;
  return `${hours.padStart(2, "0")}:${minutes}`;
}

function normalizeVisibility(value: string): ProgramVisibility {
  return normalizeValue(value).toUpperCase() === "ANO" ? "public" : "private";
}

function toEventDateTime(date: string, time: string | null, endOfDay: boolean) {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time
    ? time.split(":").slice(0, 2).map(Number)
    : endOfDay
      ? [23, 59]
      : [0, 0];

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

function mapProgramRow(record: CsvRecord, index: number, now: Date): ProgramEvent {
  const row: ProgramSheetRow = {
    code: normalizeValue(record[PROGRAM_HEADERS.code] ?? ""),
    title: normalizeValue(record[PROGRAM_HEADERS.title] ?? ""),
    visibility: normalizeVisibility(record[PROGRAM_HEADERS.public] ?? ""),
    date: normalizeValue(record[PROGRAM_HEADERS.date] ?? ""),
    time: normalizeOptionalTimeValue(record[PROGRAM_HEADERS.time] ?? ""),
    venue: normalizeOptionalValue(record[PROGRAM_HEADERS.venue] ?? ""),
    organizerWebsite: normalizeOptionalValue(
      record[PROGRAM_HEADERS.organizerWebsite] ?? ""
    ),
    ticketsUrl: normalizeOptionalValue(record[PROGRAM_HEADERS.ticketsUrl] ?? ""),
  };

  const isPast = toEventDateTime(row.date, row.time, true).getTime() < now.getTime();

  return {
    ...row,
    id: `${row.code}-${row.date}-${row.time ?? "no-time"}-${index}`,
    monthKey: row.date.slice(5, 7),
    yearKey: row.date.slice(0, 4),
    isPast,
  };
}

export function parseProgramCsv(text: string, now = new Date()) {
  const events = parseCsv(text)
    .map((record, index) => mapProgramRow(record, index, now))
    .filter((event) => event.title !== "" && event.date !== "");

  return events.sort((leftEvent, rightEvent) => {
    const leftTimestamp = toEventDateTime(
      leftEvent.date,
      leftEvent.time,
      leftEvent.time === null
    ).getTime();
    const rightTimestamp = toEventDateTime(
      rightEvent.date,
      rightEvent.time,
      rightEvent.time === null
    ).getTime();

    if (leftTimestamp === rightTimestamp) {
      return leftEvent.id.localeCompare(rightEvent.id);
    }

    return leftTimestamp - rightTimestamp;
  });
}

export function getProgramMonthOptions(): ProgramFilterOption[] {
  return Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1).padStart(2, "0"),
    label: getMonthName(index + 1),
  }));
}

export function getProgramYearOptions(events: ProgramEvent[]): ProgramFilterOption[] {
  const yearKeys = [...new Set(events.map((event) => event.yearKey))];

  return yearKeys.map((yearKey) => ({
    value: yearKey,
    label: yearKey,
  }));
}
