import { NextResponse } from "next/server";

import { BOOKING_VISIBLE_MONTH_COUNT } from "@/lib/booking/constants";
import { getBookingAvailability } from "@/lib/booking/getBookingAvailability";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postcode = searchParams.get("postcode")?.trim() ?? "";
  const showCode = searchParams.get("show")?.trim() ?? "any";
  const baseMonth = searchParams.get("baseMonth")?.trim() ?? "";
  const monthCountValue = Number(searchParams.get("monthCount") ?? BOOKING_VISIBLE_MONTH_COUNT);
  const monthCount =
    Number.isInteger(monthCountValue) && monthCountValue > 0 && monthCountValue <= 12
      ? monthCountValue
      : BOOKING_VISIBLE_MONTH_COUNT;

  if (!/^\d{5}$/.test(postcode)) {
    return NextResponse.json(
      {
        availabilityByDate: {},
        errorMessage: "Je nutné vložit PSČ, díky.",
      },
      { status: 400 }
    );
  }

  const availability = await getBookingAvailability({
    postcode,
    showCode,
    baseMonth,
    monthCount,
  });

  if (availability.errorMessage) {
    return NextResponse.json(availability, { status: 400 });
  }

  return NextResponse.json(availability);
}
