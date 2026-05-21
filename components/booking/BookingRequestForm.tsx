"use client";

import { useRef, useState } from "react";

import type { BookingShowMetadata } from "@/lib/booking/types";

const bookingLabelClassName =
  "block font-[var(--font-enriqueta)] text-[1.08rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]";

const bookingInputClassName =
  "h-[2.45rem] w-full border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-2.5 font-[var(--font-enriqueta)] text-[1rem] leading-none text-[color:var(--color-foreground)] outline-none placeholder:text-[color:var(--color-muted)] md:text-[1.1rem]";

const bookingTextareaClassName =
  "min-h-[7.75rem] w-full resize-y border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-2.5 py-2 font-[var(--font-enriqueta)] text-[1rem] leading-[1.2] text-[color:var(--color-foreground)] outline-none placeholder:text-[color:var(--color-muted)] md:min-h-[8.75rem] md:text-[1.1rem]";

type BookingRequestFormProps = {
  selectedDateLabel: string;
  selectedShowLabel: string;
  selectedShowMetadata: BookingShowMetadata | null;
};

type BookingFieldProps = {
  id: string;
  label: string;
  name: string;
  type?: "email" | "tel" | "text";
  autoComplete?: string;
  inputMode?: "email" | "numeric" | "tel" | "text";
  placeholder?: string;
  required?: boolean;
  onChange?: () => void;
};

function BookingField({
  id,
  label,
  name,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
  required = false,
  onChange,
}: BookingFieldProps) {
  return (
    <label className="block space-y-1" htmlFor={id}>
      <span className={bookingLabelClassName}>
        {label}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        required={required}
        onChange={onChange}
        className={bookingInputClassName}
      />
    </label>
  );
}

function formatMetadataLine(
  label: "ageRecommendation" | "duration" | "preparationTime",
  value: string | null
) {
  if (!value) {
    return null;
  }

  if (label === "ageRecommendation") {
    return `Pro děti ${value}`;
  }

  if (label === "duration") {
    return `Délka představení ${value} min.`;
  }

  return `Doba přípravy ${value} min.`;
}

function ShowMetadataBlock({ metadata }: { metadata: BookingShowMetadata | null }) {
  if (!metadata) {
    return null;
  }

  const metadataLines = [
    formatMetadataLine("ageRecommendation", metadata.ageRecommendation),
    formatMetadataLine("duration", metadata.duration),
    formatMetadataLine("preparationTime", metadata.preparationTime),
  ].filter((line): line is string => line !== null);

  if (metadataLines.length === 0) {
    return null;
  }

  return (
    <div className="space-y-0.5 text-[0.9rem] leading-[1.22] text-[color:var(--color-muted)] md:text-[0.98rem]">
      {metadataLines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

export function BookingRequestForm({
  selectedDateLabel,
  selectedShowLabel,
  selectedShowMetadata,
}: BookingRequestFormProps) {
  const [submitMessage, setSubmitMessage] = useState("");
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  function clearSubmitMessage() {
    setSubmitMessage("");
  }

  function syncContactValidation() {
    const emailValue = emailInputRef.current?.value.trim() ?? "";
    const phoneValue = phoneInputRef.current?.value.trim() ?? "";
    const contactMessage =
      emailValue !== "" || phoneValue !== ""
        ? ""
        : "Vyplňte e-mail nebo telefon.";

    if (emailInputRef.current) {
      emailInputRef.current.setCustomValidity(contactMessage);
    }

    if (phoneInputRef.current) {
      phoneInputRef.current.setCustomValidity(contactMessage);
    }
  }

  function handleContactChange() {
    syncContactValidation();
    clearSubmitMessage();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearSubmitMessage();
    syncContactValidation();

    if (!event.currentTarget.reportValidity()) {
      return;
    }

    setSubmitMessage("Formulář zatím není napojený na odesílání.");
  }

  return (
    <section className="space-y-3.5 pt-2 md:space-y-4 md:pt-3">
      <div className="space-y-1">
        <p className="font-[var(--font-enriqueta)] text-[1.2rem] leading-tight font-bold text-[color:var(--color-foreground)] md:text-[1.48rem]">
          Vybraný termín: {selectedDateLabel}
        </p>
        <p className="font-[var(--font-enriqueta)] text-[1.04rem] leading-tight text-[color:var(--color-muted)] md:text-[1.22rem]">
          Představení: {selectedShowLabel}
        </p>
        <ShowMetadataBlock metadata={selectedShowMetadata} />
      </div>

      <form className="space-y-2.5 md:space-y-3" onSubmit={handleSubmit}>
        <BookingField
          id="booking-name"
          name="name"
          label="jméno a příjmení"
          autoComplete="name"
          required
          onChange={clearSubmitMessage}
        />

        <BookingField
          id="booking-address"
          name="address"
          label="adresa"
          autoComplete="street-address"
          onChange={clearSubmitMessage}
        />

        <div className="grid gap-4 md:grid-cols-2 md:gap-7">
          <label className="block space-y-1" htmlFor="booking-email">
            <span className={bookingLabelClassName}>
              e-mail
            </span>
            <input
              ref={emailInputRef}
              id="booking-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              onChange={handleContactChange}
              className={bookingInputClassName}
            />
          </label>

          <label className="block space-y-1" htmlFor="booking-phone">
            <span className={bookingLabelClassName}>
              telefon
            </span>
            <input
              ref={phoneInputRef}
              id="booking-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              onChange={handleContactChange}
              className={bookingInputClassName}
            />
          </label>

          <BookingField
            id="booking-audience"
            name="audienceCount"
            label="počet diváků"
            inputMode="numeric"
            required
            onChange={clearSubmitMessage}
          />
          <BookingField
            id="booking-show-start"
            name="showStart"
            label="začátek představení"
            onChange={clearSubmitMessage}
          />
        </div>

        <label className="block space-y-1" htmlFor="booking-note">
          <span className={bookingLabelClassName}>
            poznámka
          </span>
          <textarea
            id="booking-note"
            name="note"
            rows={4}
            onChange={clearSubmitMessage}
            className={bookingTextareaClassName}
          />
        </label>

        <div className="flex flex-col items-end gap-2">
          {submitMessage ? (
            <p aria-live="polite" className="text-sm text-[color:var(--color-accent)]">
              {submitMessage}
            </p>
          ) : null}
          <button
            type="submit"
            className="min-w-[11.9rem] bg-[#79b726] px-[1.05rem] py-[0.6rem] font-[var(--font-enriqueta)] text-[1.12rem] leading-none text-white transition-opacity hover:opacity-92 md:min-w-[15.75rem] md:px-[1.5rem] md:py-[0.8rem] md:text-[1.45rem]"
          >
            odeslat poptávku
          </button>
        </div>
      </form>
    </section>
  );
}
