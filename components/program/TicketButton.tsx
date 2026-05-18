type TicketButtonProps = {
  href: string;
};

export function TicketButton({ href }: TicketButtonProps) {
  const baseClassName =
    "inline-flex min-w-[10.75rem] items-center justify-center bg-[color:var(--color-button-surface)] px-4 py-3 font-[var(--font-enriqueta)] text-[1.25rem] leading-none font-bold text-[color:var(--color-accent)] transition-colors";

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
