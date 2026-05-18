export type BookingShowOption = {
  value: string;
  label: string;
};

export type BookingShowDictionaryEntry = {
  code: string;
  title: string;
};

export type BookingDayStatus = "available" | "playing" | "unavailable";

export type BookingAvailabilityByDate = Record<string, BookingDayStatus>;

export type BookingRestrictionStatus = "obsazeno" | "omezene";

export type BookingRestriction = {
  fromDate: string | null;
  toDate: string | null;
  weekday: string | null;
  status: BookingRestrictionStatus;
  maxKm: number | null;
  showCode: string;
  note: string | null;
};

export type BookingCalendarCell =
  | {
      key: string;
      type: "empty";
    }
  | {
      key: string;
      type: "day";
      date: Date;
      isoDate: string;
      dayNumber: number;
      status: BookingDayStatus;
      isCurrentMonth: true;
    };

export type BookingMonthModel = {
  key: string;
  monthDate: Date;
  monthLabel: string;
  yearLabel: string;
  cells: BookingCalendarCell[];
};

export type BookingAvailabilityRequest = {
  baseMonth: string;
  monthCount: number;
  postcode: string;
  showCode: string;
};

export type BookingAvailabilityResponse = {
  availabilityByDate: BookingAvailabilityByDate;
  errorMessage?: string;
};
