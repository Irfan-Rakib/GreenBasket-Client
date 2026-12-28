"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { CircleAlert, ShoppingBasket, RotateCw } from "lucide-react";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const [loading, setLoading] = useState(Boolean(orderId));
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    apiFetch("/api/payments/cancel", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    })
      .then(() => {
        if (active) {
          sessionStorage.removeItem("greenbasket-pending-order");
          setCancelled(true);
        }
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "The unpaid checkout could not be cancelled.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [orderId, attempt]);

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <section className="max-w-lg rounded-2xl border border-[var(--gb-border)] bg-white p-8 text-center shadow-sm">
        <CircleAlert className="mx-auto h-11 w-11 text-amber-700" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-[var(--gb-forest)]">Payment wasn’t completed</h1>
        {loading ? (
          <p className="mt-2 text-sm text-[var(--gb-muted)]" role="status">Cancelling the unpaid checkout…</p>
        ) : error ? (
          <>
            <p className="mt-2 text-sm leading-6 text-red-700" role="alert">{error}</p>
            <button type="button" onClick={() => {
              setLoading(true);
              setError("");
              setAttempt((current) => current + 1);
            }} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--gb-forest)] px-4 py-2.5 text-sm font-semibold text-white">
              <RotateCw size={16} /> Try again
            </button>
          </>
        ) : cancelled ? (
          <p className="mt-2 text-sm leading-6 text-[var(--gb-muted)]">
            The unpaid checkout is cancelled and reserved stock is back in the store. Your basket is unchanged.
          </p>
        ) : (
          <p className="mt-2 text-sm leading-6 text-[var(--gb-muted)]">
            No payment was made. Return to your basket to choose another payment method.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/cart" className="inline-flex items-center gap-2 rounded-lg bg-[var(--gb-forest)] px-4 py-2.5 text-sm font-semibold text-white">
            <ShoppingBasket size={16} /> Return to basket
          </Link>
          <Link href="/dashboard/user/orders" className="rounded-lg border border-[var(--gb-border)] px-4 py-2.5 text-sm font-semibold text-[var(--gb-forest)]">
            View orders
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<div className="gb-page-loading" role="status">Loading payment status…</div>}>
      <PaymentFailContent />
    </Suspense>
  );
}
