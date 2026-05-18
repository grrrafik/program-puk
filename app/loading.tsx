export default function Loading() {
  return (
    <main className="flex-1 px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-5 w-28 animate-pulse rounded-full bg-black/10" />
        <div className="h-20 w-80 animate-pulse bg-black/10" />
        <div className="grid gap-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse border border-black/5 bg-white/70"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
