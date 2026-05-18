export type BookingShowOption = {
  value: string;
  label: string;
};

export type BookingDayStatus = "available" | "unavailable";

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
