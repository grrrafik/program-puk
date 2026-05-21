import { ProgramList } from "@/components/program/ProgramList";
import { getProgramEvents } from "@/lib/program/getProgramEvents";

export const dynamic = "force-dynamic";

export default async function Home() {
  const events = await getProgramEvents();

  return (
    <main className="flex-1 px-4 py-5 md:px-7 md:py-6 lg:px-8 lg:py-6">
      <section className="mx-auto max-w-[67rem] space-y-4 md:space-y-5">
        <header className="space-y-2 pt-1">
          <h1 className="text-[2.4rem] leading-[0.9] font-bold text-[color:var(--color-foreground)] md:text-[3.15rem]">
            Program
          </h1>
        </header>

        <ProgramList events={events} />
      </section>
    </main>
  );
}
