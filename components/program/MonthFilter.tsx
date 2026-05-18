import type { ProgramFilterOption } from "@/lib/program/types";

type MonthFilterProps = {
  id: string;
  label: string;
  options: ProgramFilterOption[];
  selectedValue: string;
  onChange: (value: string) => void;
};

export function MonthFilter({
  id,
  label,
  options,
  selectedValue,
  onChange,
}: MonthFilterProps) {
  return (
    <div className="max-w-[16rem] space-y-1">
      <label
        htmlFor={id}
        className="block font-[var(--font-enriqueta)] text-[1.55rem] leading-none font-bold text-[color:var(--color-foreground)]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={selectedValue}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-3 py-2 pr-9 font-[var(--font-enriqueta)] text-[1.45rem] leading-none text-[color:var(--color-date-text)] outline-none"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 h-0 w-0 -translate-y-1/2 border-l-[7px] border-r-[7px] border-t-[9px] border-l-transparent border-r-transparent border-t-[color:var(--color-date-text)]" />
      </div>
    </div>
  );
}
