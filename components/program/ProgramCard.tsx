import { TicketButton } from "@/components/program/TicketButton";
import {
  formatDateBlockDayMonth,
  formatDateBlockYear,
  formatEventTime,
  getOrganizerLabel,
} from "@/lib/program/formatters";
import type { ProgramEvent } from "@/lib/program/types";

type ProgramCardProps = {
  event: ProgramEvent;
};

export function ProgramCard({ event }: ProgramCardProps) {
  const isPublic = event.visibility === "public";
  const eventTime = isPublic && event.time ? formatEventTime(event.time) : null;

  return (
    <article
      className={`transition-opacity ${
        event.isPast ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="grid gap-0 md:grid-cols-[6.1rem_minmax(0,1fr)] md:gap-1.5 md:items-stretch">
        <div
          className={`flex items-center justify-between px-3 text-left md:min-h-full md:flex-col md:justify-between md:px-2.5 md:py-2 md:text-center ${
            isPublic ? "py-1.5" : "py-1"
          } ${
            isPublic
              ? "border border-[color:var(--color-date-block)] bg-[color:var(--color-date-block)] text-[color:var(--color-date-text)]"
              : "border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-muted)] text-[color:var(--color-accent)] md:border-[3px]"
          }`}
        >
          <div className="md:space-y-0.5">
            <p
              className={`font-[var(--font-enriqueta)] leading-[0.95] font-bold md:text-[1.75rem] ${
                isPublic ? "text-[1.4rem]" : "text-[1.2rem]"
              }`}
            >
              {formatDateBlockDayMonth(event.date)}
            </p>
            <p className="hidden font-[var(--font-enriqueta)] text-[0.72rem] leading-none font-medium md:block">
              {formatDateBlockYear(event.date)}
            </p>
          </div>

          {eventTime ? (
            <p className="font-[var(--font-enriqueta)] text-[1.15rem] leading-none font-medium md:text-[1.5rem]">
              {eventTime}
            </p>
          ) : (
            <div aria-hidden="true" className="hidden h-4 md:block" />
          )}
        </div>

        <div
          className={`grid gap-2 px-3 md:border md:px-3.5 md:py-2 ${
            isPublic ? "py-2.5" : "py-2"
          } ${
            isPublic
              ? "bg-[color:var(--color-surface)] md:grid-cols-[minmax(0,1fr)_10.75rem] md:border-transparent"
              : "border-x border-b border-t-0 border-[color:var(--color-border-strong)] bg-transparent md:border-[3px]"
          }`}
        >
          <div className="space-y-2 self-center">
            <h2
              className={`leading-[0.94] font-bold text-[color:var(--color-foreground)] md:text-[1.75rem] ${
                isPublic ? "text-[1.42rem]" : "text-[1.18rem]"
              }`}
            >
              {event.title}
            </h2>

            <div
              className={`space-y-0.5 leading-[1.14] font-semibold text-[color:var(--color-muted)] md:text-[0.88rem] ${
                isPublic ? "text-[0.84rem]" : "text-[0.74rem]"
              }`}
            >
              {isPublic && event.venue ? <p>{event.venue}</p> : null}
              {!isPublic ? <p>NEVEŘEJNÉ</p> : null}
              {isPublic && event.organizerWebsite ? (
                <a
                  href={event.organizerWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[color:var(--color-border-strong)] underline-offset-4 transition-colors hover:text-[color:var(--color-accent-strong)]"
                >
                  {getOrganizerLabel()}
                </a>
              ) : null}
            </div>
          </div>

          {isPublic && event.ticketsUrl ? (
            <div className="flex items-center justify-end md:justify-end md:pr-3 lg:pr-4">
              <TicketButton href={event.ticketsUrl} />
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
