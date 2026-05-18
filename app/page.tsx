import { ProgramList } from "@/components/program/ProgramList";
import { getProgramEvents } from "@/lib/program/getProgramEvents";

export const dynamic = "force-dynamic";

export default async function Home() {
  const events = await getProgramEvents();

  return (
    <main className="flex-1 px-4 py-5 md:px-8 md:py-6 lg:px-12">
      <section className="mx-auto max-w-[100rem] space-y-4">
        <header className="space-y-2 pt-1">
          <h1 className="text-[3.15rem] leading-[0.88] font-bold text-[color:var(--color-foreground)] md:text-[4.75rem]">
            Program
          </h1>
        </header>

        <ProgramList events={events} />
      </section>
    </main>
  );
}
