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

  return (
    <article
      className={`transition-opacity ${
        event.isPast ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="grid gap-1.5 md:grid-cols-[6.75rem_minmax(0,1fr)] md:items-stretch">
        <div
          className={`flex min-h-[7.75rem] flex-col justify-between px-3 py-2.5 text-center md:min-h-full ${
            isPublic
              ? "border border-[color:var(--color-date-block)] bg-[color:var(--color-date-block)] text-[color:var(--color-date-text)]"
              : "border-[3px] border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-muted)] text-[color:var(--color-accent)]"
          }`}
        >
          <div className="space-y-0.5">
            <p className="font-[var(--font-enriqueta)] text-[1.95rem] leading-[0.95] font-bold">
              {formatDateBlockDayMonth(event.date)}
            </p>
            <p className="font-[var(--font-enriqueta)] text-[0.72rem] leading-none font-medium">
              {formatDateBlockYear(event.date)}
            </p>
          </div>

          {isPublic && event.time ? (
            <p className="font-[var(--font-enriqueta)] text-[1.7rem] leading-none font-medium">
              {formatEventTime(event.time)}
            </p>
          ) : (
            <div aria-hidden="true" className="h-4" />
          )}
        </div>

        <div
          className={`grid gap-2 border px-3 py-2.5 md:px-4 md:py-2.5 ${
            isPublic
              ? "border-transparent bg-[color:var(--color-surface)] md:grid-cols-[minmax(0,1fr)_10.75rem]"
              : "border-[3px] border-[color:var(--color-border-strong)] bg-transparent"
          }`}
        >
          <div className="space-y-3 self-center">
            <h2 className="text-[1.35rem] leading-[0.92] font-bold text-[color:var(--color-foreground)] md:text-[2rem]">
              {event.title}
            </h2>

            <div className="space-y-0.5 text-[0.84rem] leading-[1.14] font-semibold text-[color:var(--color-muted)] md:text-[0.88rem]">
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
            <div className="flex items-center justify-start md:justify-end md:pr-4 lg:pr-6">
              <TicketButton href={event.ticketsUrl} />
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
