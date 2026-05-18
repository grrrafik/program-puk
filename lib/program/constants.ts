export const PROGRAM_SHEET_ID = "1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC";
export const PROGRAM_SHEET_GID = "386544968";
export const PROGRAM_CSV_URL = `https://docs.google.com/spreadsheets/d/${PROGRAM_SHEET_ID}/export?format=csv&gid=${PROGRAM_SHEET_GID}`;

export const PROGRAM_HEADERS = {
  code: "kód (auto)",
  title: "název",
  public: "veřejné",
  date: "datum",
  time: "čas",
  venue: "místo / akce",
  organizerWebsite: "web pořadatele",
  ticketsUrl: "vstupenky",
} as const;

export const PROGRAM_LOCALE = "cs-CZ";
export const PROGRAM_TIME_ZONE = "Europe/Prague";
