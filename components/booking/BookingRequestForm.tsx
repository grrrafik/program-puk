"use client";

import { useEffect, useRef, useState } from "react";

import type { BookingRequestResponse, BookingShowMetadata } from "@/lib/booking/types";

const bookingLabelClassName =
  "block font-[var(--font-enriqueta)] text-[1.08rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]";

const bookingInputClassName =
  "h-[2.45rem] w-full border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-2.5 font-[var(--font-enriqueta)] text-[1rem] leading-none text-[color:var(--color-foreground)] outline-none placeholder:text-[color:var(--color-muted)] md:text-[1.1rem]";

const bookingTextareaClassName =
  "min-h-[7.75rem] w-full resize-y border border-[color:var(--color-surface)] bg-[color:var(--color-surface)] px-2.5 py-2 font-[var(--font-enriqueta)] text-[1rem] leading-[1.2] text-[color:var(--color-foreground)] outline-none placeholder:text-[color:var(--color-muted)] md:min-h-[8.75rem] md:text-[1.1rem]";

type BookingRequestFormProps = {
  postcode: string;
  selectedDateKey: string;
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

type CaptchaChallenge = {
  left: number;
  right: number;
};

function createCaptchaChallenge(): CaptchaChallenge {
  return {
    left: Math.floor(Math.random() * 6) + 2,
    right: Math.floor(Math.random() * 6) + 2,
  };
}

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
      <span className={bookingLabelClassName}>{label}</span>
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

function CaptchaField({
  challenge,
  onChange,
}: {
  challenge: CaptchaChallenge;
  onChange?: () => void;
}) {
  return (
    <label className="block space-y-1" htmlFor="booking-captcha">
      <span className={bookingLabelClassName}>kontrolní otázka</span>
      <p className="text-[0.92rem] leading-[1.2] text-[color:var(--color-muted)] md:text-[1rem]">
        Kolik je {challenge.left} + {challenge.right}?
      </p>
      <input
        id="booking-captcha"
        name="captchaAnswer"
        inputMode="numeric"
        required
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
  postcode,
  selectedDateKey,
  selectedDateLabel,
  selectedShowLabel,
  selectedShowMetadata,
}: BookingRequestFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitMessage, setSubmitMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaChallenge, setCaptchaChallenge] = useState<CaptchaChallenge>({
    left: 3,
    right: 4,
  });

  useEffect(() => {
    setCaptchaChallenge(createCaptchaChallenge());
  }, []);

  function clearSubmitMessage() {
    setSubmitMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearSubmitMessage();

    if (!event.currentTarget.reportValidity()) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/booking-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postcode,
          selectedDateKey,
          selectedShowLabel,
          name: String(formData.get("name") ?? ""),
          address: String(formData.get("address") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          showStart: String(formData.get("showStart") ?? ""),
          audienceCount: String(formData.get("audienceCount") ?? ""),
          note: String(formData.get("note") ?? ""),
          captchaLeft: captchaChallenge.left,
          captchaRight: captchaChallenge.right,
          captchaAnswer: String(formData.get("captchaAnswer") ?? ""),
        }),
      });
      const payload = (await response.json()) as BookingRequestResponse;

      setSubmitMessage(payload.message);

      if (response.ok) {
        formRef.current?.reset();
      }
    } catch {
      setSubmitMessage("Poptávku se nepodařilo odeslat. Zkuste to prosím znovu později.");
    } finally {
      setCaptchaChallenge(createCaptchaChallenge());
      setIsSubmitting(false);
    }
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

      <form ref={formRef} className="space-y-2.5 md:space-y-3" onSubmit={handleSubmit}>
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
          required
          onChange={clearSubmitMessage}
        />

        <div className="grid gap-4 md:grid-cols-2 md:gap-7">
          <BookingField
            id="booking-email"
            name="email"
            label="e-mail"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            onChange={clearSubmitMessage}
          />

          <BookingField
            id="booking-phone"
            name="phone"
            label="telefon"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            onChange={clearSubmitMessage}
          />

          <BookingField
            id="booking-audience"
            name="audienceCount"
            label="počet diváků"
            inputMode="numeric"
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
          <span className={bookingLabelClassName}>poznámka</span>
          <textarea
            id="booking-note"
            name="note"
            rows={4}
            onChange={clearSubmitMessage}
            className={bookingTextareaClassName}
          />
        </label>

        <CaptchaField challenge={captchaChallenge} onChange={clearSubmitMessage} />

        <div className="flex flex-col items-end gap-2">
          {submitMessage ? (
            <p aria-live="polite" className="text-sm text-[color:var(--color-accent)]">
              {submitMessage}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={isSubmitting}
            className="min-w-[11.9rem] bg-[#79b726] px-[1.05rem] py-[0.6rem] font-[var(--font-enriqueta)] text-[1.12rem] leading-none text-white transition-opacity hover:opacity-92 disabled:cursor-default disabled:opacity-80 md:min-w-[15.75rem] md:px-[1.5rem] md:py-[0.8rem] md:text-[1.45rem]"
          >
            {isSubmitting ? "odesílání..." : "odeslat poptávku"}
          </button>
        </div>
      </form>
    </section>
  );
}
