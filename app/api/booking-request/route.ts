import { NextResponse } from "next/server";

import { formatSelectedBookingDate, parseLocalDate } from "@/lib/booking/calendar";
import { getBookingAvailability, getEstimatedRoadDistanceKm } from "@/lib/booking/getBookingAvailability";
import { getBookingSettings } from "@/lib/booking/getBookingSettings";
import type { BookingRequestPayload, BookingRequestResponse } from "@/lib/booking/types";
import { sendEmail } from "@/lib/email/sendEmail";

export const dynamic = "force-dynamic";

const THEATRE_EMAIL_SUBJECT = "OBJEDNÁVKA Z WEBU";
const CLIENT_EMAIL_SUBJECT = "Potvrzení přijetí poptávky";
const LEGAL_CONFIRMATION_SENTENCE = "Bez tohoto potvrzení je objednávka neplatná.";

function normalizeValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function normalizeOptionalValue(value: string) {
  return value === "" ? "" : value;
}

function normalizeComparisonValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function formatRoadDistance(estimatedRoadDistanceKm: number | null) {
  return estimatedRoadDistanceKm === null ? "" : String(Math.round(estimatedRoadDistanceKm));
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fillClientConfirmationTemplate(
  template: string,
  selectedShowLabel: string,
  selectedDateLabel: string
) {
  const filledTemplate = template
    .replaceAll("{predstaveni}", selectedShowLabel)
    .replaceAll("{představení}", selectedShowLabel)
    .replaceAll("{datum}", selectedDateLabel);

  if (filledTemplate.includes(LEGAL_CONFIRMATION_SENTENCE)) {
    return filledTemplate;
  }

  return `${filledTemplate}\n\n${LEGAL_CONFIRMATION_SENTENCE}`;
}

function validatePayload(payload: BookingRequestPayload) {
  if (normalizeValue(payload.name) === "") {
    return "Vyplňte jméno a příjmení.";
  }

  if (normalizeValue(payload.address) === "") {
    return "Vyplňte adresu.";
  }

  if (!isValidEmail(normalizeValue(payload.email))) {
    return "Vyplňte platný e-mail.";
  }

  if (normalizeValue(payload.phone) === "") {
    return "Vyplňte telefon.";
  }

  if (!/^\d{5}$/.test(normalizeValue(payload.postcode))) {
    return "Je nutné vložit PSČ, díky.";
  }

  if (normalizeValue(payload.selectedShowLabel) === "") {
    return "Chybí název představení.";
  }

  try {
    parseLocalDate(normalizeValue(payload.selectedDateKey));
  } catch {
    return "Chybí platný termín představení.";
  }

  if (
    !Number.isInteger(payload.captchaLeft) ||
    !Number.isInteger(payload.captchaRight) ||
    Number(payload.captchaAnswer) !== payload.captchaLeft + payload.captchaRight
  ) {
    return "Kontrolní otázka není správně.";
  }

  return null;
}

type TheatreEmailArgs = {
  address: string;
  audienceCount: string;
  email: string;
  estimatedRoadDistanceKm: number | null;
  name: string;
  note: string;
  phone: string;
  selectedDateLabel: string;
  selectedShowLabel: string;
  showStart: string;
};

function buildTheatreEmailText(args: TheatreEmailArgs) {
  return [
    `Název představení: ${args.selectedShowLabel}`,
    `termín představení: ${args.selectedDateLabel}`,
    `začátek představení: ${args.showStart}`,
    `počet diváků: ${args.audienceCount}`,
    "",
    `adresa: ${args.address}`,
    `odhad silničních km: ${formatRoadDistance(args.estimatedRoadDistanceKm)}`,
    "",
    `jméno a příjmení: ${args.name}`,
    `email: ${args.email}`,
    `tel.: ${args.phone}`,
    "",
    `poznámka: ${args.note}`,
  ].join("\n");
}

function buildTheatreEmailHtml(args: TheatreEmailArgs) {
  const roadDistance = formatRoadDistance(args.estimatedRoadDistanceKm);

  return [
    "<div>",
    `<p><strong>Název představení:</strong> <strong>${escapeHtml(args.selectedShowLabel)}</strong></p>`,
    `<p><strong>termín představení:</strong> <strong>${escapeHtml(args.selectedDateLabel)}</strong></p>`,
    `<p><strong>začátek představení:</strong> <strong>${escapeHtml(args.showStart)}</strong></p>`,
    `<p><strong>počet diváků:</strong> <strong>${escapeHtml(args.audienceCount)}</strong></p>`,
    "<p>&nbsp;</p>",
    `<p><strong>adresa:</strong> ${escapeHtml(args.address)}</p>`,
    `<p><strong>odhad silničních km:</strong> <strong>${escapeHtml(roadDistance)}</strong></p>`,
    "<p>&nbsp;</p>",
    `<p><strong>jméno a příjmení:</strong> <strong>${escapeHtml(args.name)}</strong></p>`,
    `<p><strong>email:</strong> <strong>${escapeHtml(args.email)}</strong></p>`,
    `<p><strong>tel.:</strong> <strong>${escapeHtml(args.phone)}</strong></p>`,
    "<p>&nbsp;</p>",
    `<p><strong>poznámka:</strong> ${escapeHtml(args.note)}</p>`,
    "</div>",
  ].join("");
}

export async function POST(request: Request) {
  let payload: BookingRequestPayload;

  try {
    payload = (await request.json()) as BookingRequestPayload;
  } catch {
    return NextResponse.json<BookingRequestResponse>(
      { message: "Požadavek se nepodařilo zpracovat." },
      { status: 400 }
    );
  }

  const validationError = validatePayload(payload);

  if (validationError !== null) {
    return NextResponse.json<BookingRequestResponse>(
      { message: validationError },
      { status: 400 }
    );
  }

  try {
    const [settings, estimatedRoadDistanceKm] = await Promise.all([
      getBookingSettings(),
      getEstimatedRoadDistanceKm(normalizeValue(payload.postcode)),
    ]);

    if (settings.primaryEmail === "") {
      throw new Error("Missing primary booking email.");
    }

    const selectedDateLabel = formatSelectedBookingDate(
      parseLocalDate(normalizeValue(payload.selectedDateKey))
    );

    const theatreEmail = {
      address: normalizeValue(payload.address),
      audienceCount: normalizeOptionalValue(normalizeValue(payload.audienceCount)),
      email: normalizeValue(payload.email),
      estimatedRoadDistanceKm,
      name: normalizeValue(payload.name),
      note: normalizeOptionalValue(normalizeValue(payload.note)),
      phone: normalizeValue(payload.phone),
      selectedDateLabel,
      selectedShowLabel: normalizeValue(payload.selectedShowLabel),
      showStart: normalizeOptionalValue(normalizeValue(payload.showStart)),
    };

    await sendEmail({
      html: buildTheatreEmailHtml(theatreEmail),
      subject: THEATRE_EMAIL_SUBJECT,
      text: buildTheatreEmailText(theatreEmail),
      to: [
        settings.primaryEmail,
        ...(settings.backupEmail ? [settings.backupEmail] : []),
      ],
    });

    const normalizedClientEmail = normalizeValue(payload.email);

    // TODO: enable client confirmation after verified Resend domain is configured.
    if (false && isValidEmail(normalizedClientEmail)) {
      await sendEmail({
        subject: CLIENT_EMAIL_SUBJECT,
        text: fillClientConfirmationTemplate(
          settings.clientConfirmationTemplate,
          normalizeValue(payload.selectedShowLabel),
          selectedDateLabel
        ),
        to: [normalizedClientEmail],
      });
    }

    return NextResponse.json<BookingRequestResponse>({
      message: settings.successMessage,
    });
  } catch (error) {
    console.error("Booking request failed.", error);

    return NextResponse.json<BookingRequestResponse>(
      {
        message: "Poptávku se nepodařilo odeslat. Zkuste to prosím znovu později.",
      },
      { status: 500 }
    );
  }
}
