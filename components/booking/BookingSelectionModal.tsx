"use client";

type BookingSelectionModalProps = {
  isOpen: boolean;
  message: string;
  onClose: () => void;
};

export function BookingSelectionModal({
  isOpen,
  message,
  onClose,
}: BookingSelectionModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
      <div className="w-full max-w-xl border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface)] p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)] md:p-6">
        <div className="space-y-5">
          <p className="text-base leading-[1.35] text-[color:var(--color-foreground)] md:text-lg">
            {message}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-4 py-3 font-[var(--font-enriqueta)] text-xl leading-none text-[color:var(--color-date-text)]"
              onClick={onClose}
            >
              Pokračovat (vyplnit formulář)
            </button>
            <button
              type="button"
              className="border border-[color:var(--color-border-strong)] bg-transparent px-4 py-3 font-[var(--font-enriqueta)] text-xl leading-none text-[color:var(--color-foreground)]"
              onClick={onClose}
            >
              Chci jiný den (zpět)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
