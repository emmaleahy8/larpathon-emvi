import Link from "next/link";

/** Stub title screen. Step E8 adds the how to play, streak and notices. */
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="font-heading text-5xl">It Wasn&apos;t Me</h1>
      <p>Something of yours is gone. Nobody did it.</p>
      <nav className="flex gap-4">
        <Link className="rounded-lg bg-mustard px-4 py-2 text-ink" href="/play?mode=daily">Daily Case</Link>
        <Link className="rounded-lg border border-paper px-4 py-2" href="/play?mode=free">Free Play</Link>
      </nav>
    </main>
  );
}
