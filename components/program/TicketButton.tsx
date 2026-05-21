type TicketButtonProps = {
  href: string;
};

export function TicketButton({ href }: TicketButtonProps) {
  const baseClassName =
    "inline-flex min-w-[5.4rem] items-center justify-center bg-[color:var(--color-button-surface)] px-2 py-1.5 font-[var(--font-enriqueta)] text-[0.68rem] leading-none font-bold text-[color:var(--color-accent)] transition-colors md:min-w-[10.75rem] md:px-4 md:py-3 md:text-[1.25rem]";

  return (
    <a
      className={`${baseClassName} hover:bg-white`}
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      Vstupenky
    </a>
  );
}
