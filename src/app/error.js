"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CircleAlert } from "lucide-react";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("GreenBasket page error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <section className="max-w-lg rounded-2xl border border-[var(--gb-border)] bg-white p-8 text-center shadow-sm">
        <CircleAlert className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-[var(--gb-forest)]">This page could not load</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--gb-muted)]">
          The page ran into a problem. Try again, or return to GreenBasket and continue shopping.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => reset()} className="rounded-lg bg-[var(--gb-forest)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#24543b]">
            Try again
          </button>
          <Link href="/" className="rounded-lg border border-[var(--gb-border)] px-4 py-2.5 text-sm font-semibold text-[var(--gb-forest)] hover:bg-[var(--gb-surface)]">
            Go to home
          </Link>
        </div>
      </section>
    </main>
  );
}
