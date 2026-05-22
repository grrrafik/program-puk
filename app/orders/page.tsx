import type { Metadata } from "next";

import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { toLocalDateKey } from "@/lib/booking/calendar";
import { getBookingShows } from "@/lib/booking/getBookingShows";

export const metadata: Metadata = {
  title: "Divadlo PUK | Objednávka",
  description: "Prototyp rezervačního kalendáře Divadla PUK.",
};

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const shows = await getBookingShows();
  const todayDateKey = toLocalDateKey(new Date());

  return (
    <main className="flex-1 px-4 py-5 md:px-7 md:py-6 lg:px-8 lg:py-6">
      <section className="mx-auto max-w-[67rem] space-y-4 md:space-y-5">
        <header className="space-y-3 lg:flex lg:items-start lg:justify-between lg:gap-7 lg:space-y-0">
          <div className="space-y-2.5">
            <h1 className="text-[2.4rem] leading-[0.9] font-bold text-[color:var(--color-foreground)] md:text-[3.15rem]">
              Objednávka
            </h1>
            <div className="max-w-[34rem] space-y-1 text-[0.9rem] leading-[1.2] text-[color:var(--color-muted)] md:text-[0.98rem]">
              <p>Kalendář zobrazuje volné termíny.</p>
              <p>
                Po odeslání se vám co nejdříve ozveme a upřesníme detaily a cenu.
              </p>
            </div>
          </div>

          <aside className="w-full max-w-[15.75rem] bg-[color:var(--color-surface-muted)] px-3 py-2.5 lg:mt-0.5 lg:shrink-0">
            <ol className="space-y-0.5 font-[var(--font-enriqueta)] text-[0.92rem] leading-[1.04] text-[color:var(--color-foreground)]">
              <li>1. vložte PSČ</li>
              <li>2. (zvolte představení)</li>
              <li>3. klikněte na „zobrazit“</li>
              <li>4. Zvolte den a klikněte</li>
              <li>5. Odešlete vyplněný formulář</li>
            </ol>
          </aside>
        </header>

        <BookingCalendar shows={shows} todayDateKey={todayDateKey} />
      </section>

      <footer className="mx-auto mt-14 max-w-[67rem] text-center text-[0.72rem] leading-[1.35] text-[#9e9e9e] md:mt-16">
        <a
          className="inline-block transition-colors hover:text-[#858585]"
          href="https://adambarton.cz/"
          rel="noopener noreferrer"
          target="_blank"
        >
          © Objednávkový systém a program vytvořil Adam Bartoň
        </a>
      </footer>
    </main>
  );
}
