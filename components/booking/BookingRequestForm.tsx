"use client";

import { useRef, useState } from "react";

import type { BookingShowMetadata } from "@/lib/booking/types";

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
      <span className="block font-[var(--font-enriqueta)] text-[1.24rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.38rem]">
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
        className="h-12 w-full border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-3 font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-foreground)] outline-none placeholder:text-[color:var(--color-muted)] md:h-[3.35rem] md:text-[1.14rem]"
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
    <section className="space-y-5 pt-4 md:space-y-6 md:pt-5">
      <div className="space-y-1">
        <p className="font-[var(--font-enriqueta)] text-[1.2rem] leading-tight font-bold text-[color:var(--color-foreground)] md:text-[1.48rem]">
          Vybraný termín: {selectedDateLabel}
        </p>
        <p className="font-[var(--font-enriqueta)] text-[1.04rem] leading-tight text-[color:var(--color-muted)] md:text-[1.22rem]">
          Představení: {selectedShowLabel}
        </p>
        <ShowMetadataBlock metadata={selectedShowMetadata} />
      </div>

      <form className="space-y-3.5 md:space-y-4" onSubmit={handleSubmit}>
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
            <span className="block font-[var(--font-enriqueta)] text-[1.24rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.38rem]">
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
              className="h-12 w-full border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-3 font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-foreground)] outline-none md:h-[3.35rem] md:text-[1.14rem]"
            />
          </label>

          <label className="block space-y-1" htmlFor="booking-phone">
            <span className="block font-[var(--font-enriqueta)] text-[1.24rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.38rem]">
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
              className="h-12 w-full border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-3 font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-foreground)] outline-none md:h-[3.35rem] md:text-[1.14rem]"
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
          <span className="block font-[var(--font-enriqueta)] text-[1.24rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.38rem]">
            poznámka
          </span>
          <textarea
            id="booking-note"
            name="note"
            rows={4}
            onChange={clearSubmitMessage}
            className="min-h-36 w-full resize-y border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-3 py-2 font-[var(--font-enriqueta)] text-[1rem] text-[color:var(--color-foreground)] outline-none md:min-h-44 md:text-[1.14rem]"
          />
        </label>

        <div className="flex flex-col items-start gap-2 md:items-end">
          {submitMessage ? (
            <p aria-live="polite" className="text-sm text-[color:var(--color-accent)]">
              {submitMessage}
            </p>
          ) : null}
          <button
            type="submit"
            className="min-w-[14rem] bg-[#79b726] px-5 py-2.5 font-[var(--font-enriqueta)] text-[1.32rem] leading-none text-white transition-opacity hover:opacity-92 md:min-w-[18.5rem] md:px-7 md:py-3 md:text-[1.7rem]"
          >
            odeslat poptávku
          </button>
        </div>
      </form>
    </section>
  );
}
