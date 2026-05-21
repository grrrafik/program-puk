import { PROGRAM_SHEET_ID } from "@/lib/program/constants";

export const SHOW_DICTIONARY_GID = "1777851307";
export const RESTRICTIONS_GID = "1997510678";
export const SETTINGS_GID = "151718304";

export const SHOW_DICTIONARY_CSV_URL = `https://docs.google.com/spreadsheets/d/${PROGRAM_SHEET_ID}/export?format=csv&gid=${SHOW_DICTIONARY_GID}`;
export const RESTRICTIONS_CSV_URL = `https://docs.google.com/spreadsheets/d/${PROGRAM_SHEET_ID}/export?format=csv&gid=${RESTRICTIONS_GID}`;
export const SETTINGS_CSV_URL = `https://docs.google.com/spreadsheets/d/${PROGRAM_SHEET_ID}/export?format=csv&gid=${SETTINGS_GID}`;

export const DEFAULT_ORIGIN_POSTCODE = "51211";
export const ROAD_DISTANCE_COEFFICIENT = 1.44;
export const BOOKING_VISIBLE_MONTH_COUNT = 3;
