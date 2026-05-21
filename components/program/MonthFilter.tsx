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
    <div className="max-w-[16rem] space-y-0.5">
      <label
        htmlFor={id}
        className="block font-[var(--font-enriqueta)] text-[1.08rem] leading-none font-bold text-[color:var(--color-foreground)] md:text-[1.22rem]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={selectedValue}
          onChange={(event) => onChange(event.target.value)}
          className="h-[2.45rem] w-full appearance-none border border-[color:var(--color-accent)] bg-[color:var(--color-accent)] px-2.5 pr-7 font-[var(--font-enriqueta)] text-[1rem] leading-none text-[color:var(--color-date-text)] outline-none md:text-[1.1rem]"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 h-0 w-0 -translate-y-1/2 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-[color:var(--color-date-text)]" />
      </div>
    </div>
  );
}
