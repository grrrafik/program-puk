export type ProgramVisibility = "public" | "private";

export type ProgramSheetRow = {
  code: string;
  title: string;
  visibility: ProgramVisibility;
  date: string;
  time: string | null;
  venue: string | null;
  organizerWebsite: string | null;
  ticketsUrl: string | null;
};

export type ProgramEvent = ProgramSheetRow & {
  id: string;
  monthKey: string;
  yearKey: string;
  isPast: boolean;
};

export type ProgramFilterOption = {
  value: string;
  label: string;
};
