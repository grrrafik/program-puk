import { PROGRAM_LOCALE, PROGRAM_TIME_ZONE } from "@/lib/program/constants";

const dateFormatter = new Intl.DateTimeFormat(PROGRAM_LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: PROGRAM_TIME_ZONE,
});

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function createDateFromIso(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDateBlockDayMonth(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${day}.${month}.`;
}

export function formatDateBlockYear(date: string) {
  return date.slice(0, 4);
}

export function formatEventDate(date: string) {
  return capitalize(dateFormatter.format(createDateFromIso(date)));
}

export function formatEventTime(time: string) {
  const normalizedTime = time.trim();
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(normalizedTime);

  if (match !== null) {
    const [, hours, minutes] = match;
    return `${hours.padStart(2, "0")}.${minutes}`;
  }

  return normalizedTime.replaceAll(":", ".");
}

export function getMonthName(monthNumber: number) {
  return capitalize(
    new Intl.DateTimeFormat(PROGRAM_LOCALE, {
      month: "long",
      timeZone: PROGRAM_TIME_ZONE,
    }).format(new Date(2026, monthNumber - 1, 1))
  );
}

export function getOrganizerLabel() {
  return "stránky pořadatele";
}
