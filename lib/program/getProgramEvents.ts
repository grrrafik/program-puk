import "server-only";

import { PROGRAM_CSV_URL } from "@/lib/program/constants";
import { parseProgramCsv } from "@/lib/program/parsers";

export async function getProgramEvents() {
  const response = await fetch(PROGRAM_CSV_URL, {
    cache: "no-store",
    headers: {
      accept: "text/csv, text/plain;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Program CSV could not be loaded: ${response.status}`);
  }

  const csv = await response.text();
  return parseProgramCsv(csv);
}
