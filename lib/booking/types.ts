export type BookingShowMetadata = {
  ageRecommendation: string | null;
  duration: string | null;
  preparationTime: string | null;
  note: string | null;
};

export type BookingShowOption = {
  value: string;
  label: string;
  metadata?: BookingShowMetadata | null;
};

export type BookingShowDictionaryEntry = {
  code: string;
  title: string;
  metadata: BookingShowMetadata;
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
      dateKey: string;
      dayNumber: number;
      status: BookingDayStatus;
      isCurrentMonth: true;
      isPast: boolean;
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

export type BookingSettings = {
  primaryEmail: string;
  backupEmail: string | null;
  successMessage: string;
  clientConfirmationTemplate: string;
};

export type BookingRequestPayload = {
  selectedDateKey: string;
  selectedShowLabel: string;
  postcode: string;
  name: string;
  address: string;
  email: string;
  phone: string;
  showStart: string;
  audienceCount: string;
  note: string;
  captchaLeft: number;
  captchaRight: number;
  captchaAnswer: string;
};

export type BookingRequestResponse = {
  message: string;
};
