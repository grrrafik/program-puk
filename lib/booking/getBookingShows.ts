import "server-only";

import { parseCsv } from "@/lib/csv/parseCsv";
import type { BookingShowOption } from "@/lib/booking/types";
import { PROGRAM_SHEET_ID } from "@/lib/program/constants";

const SHOW_DICTIONARY_GID = "1777851307";
const SHOW_DICTIONARY_CSV_URL = `https://docs.google.com/spreadsheets/d/${PROGRAM_SHEET_ID}/export?format=csv&gid=${SHOW_DICTIONARY_GID}`;
const SHOW_DICTIONARY_HEADERS = {
  code: "kód",
  title: "název",
} as const;

function getUniqueDictionaryTitles(csv: string) {
  const rows = parseCsv(csv);

  return [...new Set(
    rows
      .map((row) => ({
        code: row[SHOW_DICTIONARY_HEADERS.code]?.trim() ?? "",
        title: row[SHOW_DICTIONARY_HEADERS.title]?.trim() ?? "",
      }))
      .filter((row) => row.title !== "" && row.code !== "všechny")
      .map((row) => row.title)
  )].sort((leftTitle, rightTitle) => leftTitle.localeCompare(rightTitle, "cs-CZ"));
}

export async function getBookingShows(): Promise<BookingShowOption[]> {
  const response = await fetch(SHOW_DICTIONARY_CSV_URL, {
    cache: "no-store",
    headers: {
      accept: "text/csv, text/plain;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Show dictionary CSV could not be loaded: ${response.status}`);
  }

  const csv = await response.text();
  const titles = getUniqueDictionaryTitles(csv);

  return [
    {
      value: "any",
      label: "jakékoli",
    },
    ...titles.map((title) => ({
      value: title,
      label: title,
    })),
  ];
}
