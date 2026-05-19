import "server-only";

import { parseCsv } from "@/lib/csv/parseCsv";
import { SHOW_DICTIONARY_CSV_URL } from "@/lib/booking/constants";
import type {
  BookingShowDictionaryEntry,
  BookingShowMetadata,
  BookingShowOption,
} from "@/lib/booking/types";

function normalizeComparisonValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function normalizeOptionalValue(value: string) {
  const trimmedValue = value.trim();
  return trimmedValue === "" ? null : trimmedValue;
}

function getHeaderKey(
  row: Record<string, string>,
  aliases: string[],
  fallbackIndex?: number
) {
  const headerKeys = Object.keys(row);

  for (const headerKey of headerKeys) {
    const normalizedHeaderKey = normalizeComparisonValue(headerKey);

    if (aliases.includes(normalizedHeaderKey)) {
      return headerKey;
    }
  }

  return fallbackIndex === undefined ? undefined : headerKeys[fallbackIndex];
}

function parseShowMetadata(
  row: Record<string, string>,
  metadataKeys: {
    ageRecommendationKey?: string;
    durationKey?: string;
    preparationTimeKey?: string;
    noteKey?: string;
  }
): BookingShowMetadata {
  return {
    ageRecommendation: metadataKeys.ageRecommendationKey
      ? normalizeOptionalValue(row[metadataKeys.ageRecommendationKey] ?? "")
      : null,
    duration: metadataKeys.durationKey
      ? normalizeOptionalValue(row[metadataKeys.durationKey] ?? "")
      : null,
    preparationTime: metadataKeys.preparationTimeKey
      ? normalizeOptionalValue(row[metadataKeys.preparationTimeKey] ?? "")
      : null,
    note: metadataKeys.noteKey
      ? normalizeOptionalValue(row[metadataKeys.noteKey] ?? "")
      : null,
  };
}

function parseShowDictionaryEntries(csv: string): BookingShowDictionaryEntry[] {
  const rows = parseCsv(csv);

  if (rows.length === 0) {
    return [];
  }

  const firstRow = rows[0];
  const codeKey = getHeaderKey(firstRow, ["kod", "kody", "interni kod", "interni kody"], 0);
  const titleKey = getHeaderKey(firstRow, ["nazev", "nazvy", "predstaveni", "titul"], 1);

  if (!codeKey || !titleKey) {
    return [];
  }

  const metadataKeys = {
    ageRecommendationKey: getHeaderKey(firstRow, [
      "vek",
      "vekove doporuceni",
      "doporuceny vek",
      "pro deti od",
      "pro deti",
    ]),
    durationKey: getHeaderKey(firstRow, [
      "delka",
      "trvani",
      "doba trvani",
      "delka predstaveni",
    ]),
    preparationTimeKey: getHeaderKey(firstRow, [
      "priprava",
      "cas pripravy",
      "doba pripravy",
      "priprava min",
    ]),
    noteKey: getHeaderKey(firstRow, [
      "poznamka",
      "popis",
      "note",
      "description",
      "popisek",
    ]),
  };

  return rows
    .map((row) => ({
      code: row[codeKey]?.trim() ?? "",
      title: row[titleKey]?.trim() ?? "",
      metadata: parseShowMetadata(row, metadataKeys),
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
      metadata: null,
    },
    ...entries.map((entry) => ({
      value: entry.code,
      label: entry.title,
      metadata: entry.metadata,
    })),
  ];
}
