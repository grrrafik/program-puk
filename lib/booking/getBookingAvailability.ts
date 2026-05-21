import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  DEFAULT_ORIGIN_POSTCODE,
  RESTRICTIONS_CSV_URL,
  ROAD_DISTANCE_COEFFICIENT,
} from "@/lib/booking/constants";
import {
  addMonths,
  parseLocalDate,
  parseMonthKey,
  toLocalDateKey,
} from "@/lib/booking/calendar";
import { getShowDictionaryEntries } from "@/lib/booking/getBookingShows";
import type {
  BookingAvailabilityByDate,
  BookingAvailabilityRequest,
  BookingAvailabilityResponse,
  BookingRestriction,
  BookingRestrictionStatus,
} from "@/lib/booking/types";
import { parseCsv } from "@/lib/csv/parseCsv";
import { getProgramEvents } from "@/lib/program/getProgramEvents";

type PostcodeCoordinate = {
  lat: number;
  lon: number;
};

type PostcodeDatabaseRecord = {
  lat: number;
  lon: number;
};

type PostcodeDatabase = {
  metadata?: {
    vychozi_bod_doporuceny?: {
      psc?: string;
      lat?: number;
      lon?: number;
      koeficient_okliky?: number;
    };
  };
  psc?: Record<string, PostcodeDatabaseRecord[]>;
};

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("cs-CZ", {
  weekday: "long",
});

const CZECH_WEEKDAY_TO_JS_DAY: Record<string, number> = {
  nedele: 0,
  pondeli: 1,
  utery: 2,
  streda: 3,
  ctvrtek: 4,
  patek: 5,
  sobota: 6,
};

let postcodeDatabasePromise: Promise<PostcodeDatabase> | null = null;

function normalizeValue(value: string) {
  return value.trim();
}

function normalizeOptionalValue(value: string) {
  const trimmedValue = normalizeValue(value);
  return trimmedValue === "" ? null : trimmedValue;
}

function normalizeComparisonValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function parseRestrictionStatus(value: string): BookingRestrictionStatus | null {
  const normalizedValue = normalizeComparisonValue(value);

  if (normalizedValue === "obsazeno" || normalizedValue === "omezene") {
    return normalizedValue;
  }

  return null;
}

function parseRestrictionCsv(csv: string): BookingRestriction[] {
  const rows = parseCsv(csv);

  if (rows.length === 0) {
    return [];
  }

  const [
    fromDateKey = "",
    toDateKey = "",
    weekdayKey = "",
    statusKey = "",
    maxKmKey = "",
    showCodeKey = "",
    noteKey = "",
  ] = Object.keys(rows[0]);

  return rows
    .map((row) => {
      const status = parseRestrictionStatus(row[statusKey] ?? "");
      const showCode = normalizeValue(row[showCodeKey] ?? "");

      if (status === null || showCode === "") {
        return null;
      }

      const maxKmValue = normalizeOptionalValue(row[maxKmKey] ?? "");
      const parsedMaxKm = maxKmValue === null ? null : Number(maxKmValue);

      return {
        fromDate: normalizeOptionalValue(row[fromDateKey] ?? ""),
        toDate: normalizeOptionalValue(row[toDateKey] ?? ""),
        weekday: normalizeOptionalValue(row[weekdayKey] ?? ""),
        status,
        maxKm:
          parsedMaxKm === null || Number.isNaN(parsedMaxKm) ? null : parsedMaxKm,
        showCode,
        note: normalizeOptionalValue(row[noteKey] ?? ""),
      } satisfies BookingRestriction;
    })
    .filter((restriction): restriction is BookingRestriction => restriction !== null);
}

async function fetchRestrictionsCsv() {
  const response = await fetch(RESTRICTIONS_CSV_URL, {
    cache: "no-store",
    headers: {
      accept: "text/csv, text/plain;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Restrictions CSV could not be loaded: ${response.status}`);
  }

  return response.text();
}

async function getRestrictions() {
  const csv = await fetchRestrictionsCsv();
  return parseRestrictionCsv(csv);
}

async function getPostcodeDatabase() {
  if (postcodeDatabasePromise === null) {
    const jsonPath = path.join(process.cwd(), "data", "puk_psc_souradnice.json");
    postcodeDatabasePromise = readFile(jsonPath, "utf8").then((fileContent) =>
      JSON.parse(fileContent) as PostcodeDatabase
    );
  }

  return postcodeDatabasePromise;
}

function getOriginCoordinate(database: PostcodeDatabase): PostcodeCoordinate | null {
  const metadataOrigin = database.metadata?.vychozi_bod_doporuceny;

  if (metadataOrigin?.lat !== undefined && metadataOrigin.lon !== undefined) {
    return {
      lat: metadataOrigin.lat,
      lon: metadataOrigin.lon,
    };
  }

  const fallbackRecord = database.psc?.[DEFAULT_ORIGIN_POSTCODE]?.[0];

  if (!fallbackRecord) {
    return null;
  }

  return {
    lat: fallbackRecord.lat,
    lon: fallbackRecord.lon,
  };
}

function getDestinationCoordinate(
  database: PostcodeDatabase,
  postcode: string
): PostcodeCoordinate | null {
  const record = database.psc?.[postcode]?.[0];

  if (!record) {
    return null;
  }

  return {
    lat: record.lat,
    lon: record.lon,
  };
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function getHaversineDistanceKm(origin: PostcodeCoordinate, destination: PostcodeCoordinate) {
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(destination.lat - origin.lat);
  const longitudeDelta = toRadians(destination.lon - origin.lon);
  const originLatitude = toRadians(origin.lat);
  const destinationLatitude = toRadians(destination.lat);

  const haversineValue =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2) *
      Math.cos(originLatitude) *
      Math.cos(destinationLatitude);

  const centralAngle =
    2 * Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue));

  return earthRadiusKm * centralAngle;
}

export async function getEstimatedRoadDistanceKm(postcode: string) {
  const database = await getPostcodeDatabase();
  const origin = getOriginCoordinate(database);
  const destination = getDestinationCoordinate(database, postcode);

  if (!origin || !destination) {
    return null;
  }

  const coefficient =
    database.metadata?.vychozi_bod_doporuceny?.koeficient_okliky ??
    ROAD_DISTANCE_COEFFICIENT;

  return getHaversineDistanceKm(origin, destination) * coefficient;
}

function getComputedWeekdayInfo(date: Date) {
  const computedWeekday = WEEKDAY_FORMATTER.format(date);
  const normalizedComputedWeekday = normalizeComparisonValue(computedWeekday);

  return {
    computedWeekday,
    normalizedComputedWeekday,
    computedWeekdayIndexFromString:
      CZECH_WEEKDAY_TO_JS_DAY[normalizedComputedWeekday] ?? null,
    computedWeekdayIndexFromDate: date.getDay(),
  };
}

function getRestrictionWeekdayIndex(weekday: string | null) {
  if (weekday === null) {
    return null;
  }

  return CZECH_WEEKDAY_TO_JS_DAY[normalizeComparisonValue(weekday)] ?? null;
}

function matchesRestrictionDateRange(restriction: BookingRestriction, date: Date) {
  const dateTimestamp = date.getTime();

  if (
    restriction.fromDate !== null &&
    parseLocalDate(restriction.fromDate).getTime() > dateTimestamp
  ) {
    return false;
  }

  if (
    restriction.toDate !== null &&
    parseLocalDate(restriction.toDate).getTime() < dateTimestamp
  ) {
    return false;
  }

  return true;
}

function matchesRestrictionWeekday(restriction: BookingRestriction, date: Date) {
  const restrictionWeekdayIndex = getRestrictionWeekdayIndex(restriction.weekday);

  if (restrictionWeekdayIndex === null) {
    return true;
  }

  const weekdayInfo = getComputedWeekdayInfo(date);

  return weekdayInfo.computedWeekdayIndexFromDate === restrictionWeekdayIndex;
}

function matchesRestrictionShow(restriction: BookingRestriction, showCode: string) {
  const normalizedRestrictionShowCode = normalizeComparisonValue(restriction.showCode);
  const normalizedShowCode = normalizeComparisonValue(showCode);

  return (
    normalizedRestrictionShowCode === "vsechny" ||
    normalizedRestrictionShowCode === normalizedShowCode
  );
}

function canPlayShowOnDate(
  date: Date,
  showCode: string,
  estimatedRoadDistanceKm: number,
  restrictions: BookingRestriction[]
) {
  const matchingRestrictions = restrictions.filter(
    (restriction) =>
      matchesRestrictionDateRange(restriction, date) &&
      matchesRestrictionWeekday(restriction, date) &&
      matchesRestrictionShow(restriction, showCode)
  );

  if (matchingRestrictions.some((restriction) => restriction.status === "obsazeno")) {
    return false;
  }

  return matchingRestrictions.every((restriction) => {
    if (restriction.status !== "omezene") {
      return true;
    }

    if (restriction.maxKm === null) {
      return false;
    }

    return estimatedRoadDistanceKm <= restriction.maxKm;
  });
}

function buildAvailabilityByDate(
  baseMonthDate: Date,
  monthCount: number,
  bookedDates: Set<number>,
  selectedShowCode: string,
  availableShowCodes: string[],
  estimatedRoadDistanceKm: number,
  restrictions: BookingRestriction[]
) {
  const availabilityByDate: BookingAvailabilityByDate = {};

  for (let monthOffset = 0; monthOffset < monthCount; monthOffset += 1) {
    const monthDate = addMonths(baseMonthDate, monthOffset);
    const daysInMonth = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth() + 1,
      0
    ).getDate();

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
      const dayDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNumber);
      const isoDate = toLocalDateKey(dayDate);
      const dayTimestamp = dayDate.getTime();

      if (bookedDates.has(dayTimestamp)) {
        availabilityByDate[isoDate] = "playing";
        continue;
      }

      const showCodesToCheck =
        selectedShowCode === "any" ? availableShowCodes : [selectedShowCode];

      const isAvailable = showCodesToCheck.some((showCode) =>
        canPlayShowOnDate(dayDate, showCode, estimatedRoadDistanceKm, restrictions)
      );

      availabilityByDate[isoDate] = isAvailable ? "available" : "unavailable";
    }
  }

  return availabilityByDate;
}

export async function getBookingAvailability(
  request: BookingAvailabilityRequest
): Promise<BookingAvailabilityResponse> {
  const baseMonthDate = parseMonthKey(request.baseMonth);
  const normalizedSelectedShowCode = normalizeComparisonValue(request.showCode);

  if (baseMonthDate === null) {
    return {
      availabilityByDate: {},
      errorMessage: "Neplatný měsíc kalendáře.",
    };
  }

  const estimatedRoadDistanceKm = await getEstimatedRoadDistanceKm(request.postcode);

  if (estimatedRoadDistanceKm === null) {
    return {
      availabilityByDate: {},
      errorMessage: "Zadané PSČ se nepodařilo dohledat.",
    };
  }

  const [programEvents, restrictions, shows] = await Promise.all([
    getProgramEvents(),
    getRestrictions(),
    getShowDictionaryEntries(),
  ]);

  const availableShowCodes = shows.map((show) => normalizeComparisonValue(show.code));

  if (
    normalizedSelectedShowCode !== "any" &&
    !availableShowCodes.includes(normalizedSelectedShowCode)
  ) {
    return {
      availabilityByDate: {},
      errorMessage: "Neplatné představení.",
    };
  }

  const bookedDates = new Set(
    programEvents.map((event) => parseLocalDate(event.date).getTime())
  );

  return {
    availabilityByDate: buildAvailabilityByDate(
      baseMonthDate,
      request.monthCount,
      bookedDates,
      normalizedSelectedShowCode,
      availableShowCodes,
      estimatedRoadDistanceKm,
      restrictions
    ),
  };
}
