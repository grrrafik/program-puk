import "server-only";

import { SETTINGS_CSV_URL } from "@/lib/booking/constants";
import type { BookingSettings } from "@/lib/booking/types";
import { parseCsv } from "@/lib/csv/parseCsv";

const DEFAULT_SUCCESS_MESSAGE = "Děkujeme za poptávku, ozveme se vám co nejdříve.";
const DEFAULT_CLIENT_CONFIRMATION =
  "Děkujeme za poptávku. Objednali jste představení {predstaveni} na termín {datum}. Brzy se ozveme, abychom doladili detaily a představení potvrdili. Bez tohoto potvrzení je objednávka neplatná.";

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

async function fetchSettingsCsv() {
  const response = await fetch(SETTINGS_CSV_URL, {
    cache: "no-store",
    headers: {
      accept: "text/csv, text/plain;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Settings CSV could not be loaded: ${response.status}`);
  }

  return response.text();
}

export async function getBookingSettings(): Promise<BookingSettings> {
  const rows = parseCsv(await fetchSettingsCsv());
  const settingsByKey = new Map<string, string>();

  for (const row of rows) {
    const [settingKey = "", valueKey = ""] = Object.keys(row);
    const normalizedSettingKey = normalizeComparisonValue(row[settingKey] ?? "");

    if (normalizedSettingKey !== "") {
      settingsByKey.set(normalizedSettingKey, row[valueKey] ?? "");
    }
  }

  return {
    primaryEmail:
      normalizeOptionalValue(settingsByKey.get("primarni e-mail") ?? "") ?? "",
    backupEmail: normalizeOptionalValue(settingsByKey.get("zalozni e-mail") ?? ""),
    successMessage:
      normalizeOptionalValue(settingsByKey.get("hlaska po odeslani") ?? "") ??
      DEFAULT_SUCCESS_MESSAGE,
    clientConfirmationTemplate:
      normalizeOptionalValue(settingsByKey.get("potvrzeni klientovi") ?? "") ??
      DEFAULT_CLIENT_CONFIRMATION,
  };
}
