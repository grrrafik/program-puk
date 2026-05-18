import "server-only";

import { parseCsv } from "@/lib/csv/parseCsv";
import {
  SHOW_DICTIONARY_CSV_URL,
} from "@/lib/booking/constants";
import type {
  BookingShowDictionaryEntry,
  BookingShowOption,
} from "@/lib/booking/types";

function normalizeComparisonValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function parseShowDictionaryEntries(csv: string): BookingShowDictionaryEntry[] {
  const rows = parseCsv(csv);

  if (rows.length === 0) {
    return [];
  }

  const [codeKey = "", titleKey = ""] = Object.keys(rows[0]);

  return rows
    .map((row) => ({
      code: row[codeKey]?.trim() ?? "",
      title: row[titleKey]?.trim() ?? "",
    }))
    .filter(
      (row) =>
        row.code !== "" &&
        row.title !== "" &&
        normalizeComparisonValue(row.code) !== "vsechny"
    )
    .sort((leftRow, rightRow) => leftRow.title.localeCompare(rightRow.title, "cs-CZ"));
}

async function fetchShowDictionaryCsv() {
  const response = await fetch(SHOW_DICTIONARY_CSV_URL, {
    cache: "no-store",
    headers: {
      accept: "text/csv, text/plain;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Show dictionary CSV could not be loaded: ${response.status}`);
  }

  return response.text();
}

export async function getShowDictionaryEntries(): Promise<BookingShowDictionaryEntry[]> {
  const csv = await fetchShowDictionaryCsv();
  return parseShowDictionaryEntries(csv);
}

export async function getBookingShows(): Promise<BookingShowOption[]> {
  const entries = await getShowDictionaryEntries();

  return [
    {
      value: "any",
      label: "jakékoli",
    },
    ...entries.map((entry) => ({
      value: entry.code,
      label: entry.title,
    })),
  ];
}
