import type { Metadata } from "next";

import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { getBookingShows } from "@/lib/booking/getBookingShows";

export const metadata: Metadata = {
  title: "Divadlo PUK | Objednávka",
  description: "Prototyp rezervačního kalendáře Divadla PUK.",
};

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const shows = await getBookingShows();

  return (
    <main className="flex-1 px-4 py-6 md:px-8 md:py-7 lg:px-12">
      <section className="mx-auto max-w-[72rem] space-y-5">
        <header className="space-y-4">
          <h1 className="text-[2.55rem] leading-[0.88] font-bold text-[color:var(--color-foreground)] md:text-[3.7rem]">
            Objednávka
          </h1>
          <div className="max-w-5xl space-y-1.5 text-[0.92rem] leading-[1.24] text-[color:var(--color-muted)] md:text-[1.05rem]">
            <p>Kalendář zobrazuje volné termíny. Nejprve vložte své PSČ.</p>
            <p>
              Klikněte na den a pokračujte vyplněním formuláře a odesláním
              poptávky.
            </p>
            <p>
              Po odeslání se vám co nejdříve ozveme a upřesníme detaily a cenu.
            </p>
          </div>
        </header>

        <BookingCalendar shows={shows} />
      </section>
    </main>
  );
}
